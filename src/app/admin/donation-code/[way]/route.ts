import { isAdmin } from "@/lib/admin";
import { getCodePicture } from "@/lib/donations";
import { isWay } from "@/lib/parse-donations";

/** Your own QR code on the settings page, also while donations are off. */
export async function GET(_request: Request, { params }: RouteContext<"/admin/donation-code/[way]">): Promise<Response> {
  const { way } = await params;
  const jpeg = (await isAdmin()) && isWay(way) ? await getCodePicture(way) : null;
  if (!jpeg) return new Response("Not found", { status: 404 });
  return new Response(jpeg, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
