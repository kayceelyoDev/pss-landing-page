import { after } from "next/server";
import { maySendReceipt, visitorId } from "@/lib/limits";
import { notify, receiptLink } from "@/lib/notifications";
import { parseReceipt, type ReceiptAnswer, type ReceiptErrors } from "@/lib/parse-receipt";
import { isJpeg, MAX_SCREENSHOT_BYTES } from "@/lib/parse-report";
import { addReceipt, forgetOldReceipts } from "@/lib/receipts";
import { openDonations } from "@/lib/site-settings";

const MAX_BODY_BYTES = MAX_SCREENSHOT_BYTES + 50_000;

export async function POST(request: Request): Promise<Response> {
  if (request.headers.get("sec-fetch-site") === "cross-site") return refuse(403, { form: "Send the receipt from this website." });
  if (!(await openDonations())) return refuse(403, { form: "Donations are closed for now, so receipts cannot be sent." });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return refuse(413, { picture: "This picture is too big. Choose another one." });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return refuse(400, { form: "The receipt did not arrive whole. Send it again." });
  }

  const parsed = parseReceipt(form);
  if ("errors" in parsed) return refuse(400, parsed.errors);

  const file = form.get("picture");
  if (!(file instanceof File) || file.size === 0) return refuse(400, { picture: "Choose the picture of your receipt." });
  const jpeg = file.size <= MAX_SCREENSHOT_BYTES ? new Uint8Array(await file.arrayBuffer()) : null;
  if (!jpeg || !isJpeg(jpeg)) return refuse(400, { picture: "This picture cannot be used. Choose another one." });

  try {
    if (!(await maySendReceipt(visitorId(request.headers)))) {
      return refuse(429, { form: "Too many receipts came in at once. Keep this page open and send it again in an hour." });
    }
    const id = await addReceipt(parsed.receipt, jpeg);
    after(async () => {
      await notify({
        kind: "donation",
        title: "Somebody sent a donation receipt",
        body: parsed.receipt.email ? "With an email address, so you can write back." : "Without an email address.",
        link: receiptLink(id),
      });
      await forgetOldReceipts().catch((error) => console.error("Old receipts could not be deleted:", error));
    });
    return Response.json({ saved: true } satisfies ReceiptAnswer, { status: 201 });
  } catch (error) {
    console.error("A donation receipt could not be saved:", error);
    return refuse(503, { form: "The receipt could not be saved. Everything is still here, so wait a minute and send it again." });
  }
}

function refuse(status: number, errors: ReceiptErrors): Response {
  return Response.json({ errors } satisfies ReceiptAnswer, { status });
}
