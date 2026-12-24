import { after } from "next/server";
import { mayReport, visitorId } from "@/lib/limits";
import { notify, reportLink } from "@/lib/notifications";
import { isJpeg, MAX_SCREENSHOT_BYTES, parseReport, platforms, versionName, type ReportAnswer, type ReportErrors } from "@/lib/parse-report";
import { addReport } from "@/lib/reports";
import { siteSettings } from "@/lib/site-settings";

const MAX_BODY_BYTES = MAX_SCREENSHOT_BYTES + 100_000;

export async function POST(request: Request): Promise<Response> {
  if (request.headers.get("sec-fetch-site") === "cross-site") return refuse(403, { form: "Send the report from this website." });
  if (!(await siteSettings()).reportsOpen) return refuse(403, { form: "Bug reports are closed for now. Try again another day." });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return refuse(413, { screenshot: "This picture is too big. Choose another one." });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return refuse(400, { form: "The report did not arrive whole. Send it again." });
  }

  const parsed = parseReport(form);
  if ("errors" in parsed) return refuse(400, parsed.errors);

  let screenshot: Uint8Array | null = null;
  const file = form.get("screenshot");
  if (file instanceof File && file.size > 0) {
    screenshot = new Uint8Array(await file.arrayBuffer());
    if (screenshot.length > MAX_SCREENSHOT_BYTES || !isJpeg(screenshot)) {
      return refuse(400, { screenshot: "This picture cannot be used. Choose another one." });
    }
  }

  try {
    if (!(await mayReport(visitorId(request.headers)))) {
      return refuse(429, { form: "Too many reports came in at once. Keep this page open and send it again in an hour." });
    }
    const { report } = parsed;
    const number = await addReport(report, screenshot);
    after(() =>
      notify({
        kind: "report",
        title: `Bug report ${number}: ${shorten(report.what)}`,
        body: `${platforms[report.platform]}, ${versionName(report.version).toLowerCase()}`,
        link: reportLink(number),
      }),
    );
    return Response.json({ number } satisfies ReportAnswer, { status: 201 });
  } catch (error) {
    console.error("A bug report could not be saved:", error);
    return refuse(503, { form: "The report could not be saved. Your words are still here, so wait a minute and send it again." });
  }
}

function refuse(status: number, errors: ReportErrors): Response {
  return Response.json({ errors } satisfies ReportAnswer, { status });
}

function shorten(text: string): string {
  const line = text.replace(/\s+/g, " ");
  return line.length > 90 ? `${line.slice(0, 89).trimEnd()}…` : line;
}
