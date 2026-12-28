import { isAdmin } from "@/lib/admin";
import { getReceiptPicture } from "@/lib/receipts";

export async function GET(_request: Request, { params }: RouteContext<"/admin/receipts/picture/[id]">): Promise<Response> {
  const { id } = await params;
  if (!(await isAdmin()) || !/^\d{1,9}$/.test(id)) return new Response("Not found", { status: 404 });
  const jpeg = await getReceiptPicture(Number(id));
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
