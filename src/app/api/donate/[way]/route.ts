import { getCodePicture } from "@/lib/donations";
import { isWay } from "@/lib/parse-donations";
import { openDonations } from "@/lib/site-settings";

/** The picture of one QR code. The page asks for it with its mark (?v=), so a new picture has a new address. */
export async function GET(_request: Request, { params }: RouteContext<"/api/donate/[way]">): Promise<Response> {
  const { way } = await params;
  if (!isWay(way) || !(await openDonations())?.codes.some((code) => code.way === way)) return new Response("Not found", { status: 404 });
  const jpeg = await getCodePicture(way);
  if (!jpeg) return new Response("Not found", { status: 404 });
  return new Response(jpeg, {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
