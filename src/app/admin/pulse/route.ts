import { isAdmin } from "@/lib/admin";
import { databaseReady } from "@/lib/database";
import { readMark } from "../open-admin";

/** What an open admin page asks every few seconds: is there anything new? See live-update.tsx. */
export async function GET(): Promise<Response> {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    if (!databaseReady() || !(await isAdmin())) return new Response(null, { status: 401, headers });
    return Response.json({ mark: await readMark() }, { headers });
  } catch (error) {
    console.error("The admin could not look for changes:", error);
    return new Response(null, { status: 503, headers });
  }
}
