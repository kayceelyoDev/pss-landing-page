import { databaseReady } from "@/lib/database";
import { mayCountGame, visitorId } from "@/lib/limits";
import { countGame } from "@/lib/numbers";
import { parseGameStart } from "@/lib/parse-visit";

/**
 * The game tells that it was opened (scripts/net/play_count.gd in the game). It sends the version, the platform and
 * whether it is the first time. After any answer but 204 it tries again the next time it is opened.
 */
export async function POST(request: Request): Promise<Response> {
  if (!databaseReady()) return new Response(null, { status: 503 });
  let start;
  try {
    const text = await request.text();
    start = text.length < 500 ? parseGameStart(JSON.parse(text)) : null;
  } catch {
    start = null;
  }
  if (!start) return new Response(null, { status: 400 });

  try {
    if (!(await mayCountGame(visitorId(request.headers)))) return new Response(null, { status: 429 });
    await countGame(start);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("An opened game could not be counted:", error);
    return new Response(null, { status: 503 });
  }
}
