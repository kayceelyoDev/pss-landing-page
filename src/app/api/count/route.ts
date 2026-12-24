import { countOnce, countsVisits, fileName } from "@/lib/numbers";
import { deviceOf, isPage, isRobot, parseFileName, sourceOf } from "@/lib/parse-visit";
import { getReleases } from "@/lib/releases";

/** The visitor's browser tells that a page was opened, or a download button was pressed. The answer is always empty. */
export async function POST(request: Request): Promise<Response> {
  const { headers } = request;
  const agent = headers.get("user-agent") ?? "";
  if (!countsVisits() || isRobot(agent) || headers.get("sec-fetch-site") === "cross-site") return done();

  try {
    const text = await request.text();
    const sent = text.length < 500 ? (JSON.parse(text) as Record<string, unknown> | null) : null;
    if (isPage(sent?.page)) {
      await countOnce(headers, "visit", [
        { kind: "visitor", name: "" },
        { kind: "source", name: sourceOf(sent.from, headers.get("host")) },
        { kind: "country", name: countryOf(headers) },
        { kind: "device", name: deviceOf(agent) },
      ]);
      await countOnce(headers, `page ${sent.page}`, [{ kind: "page", name: sent.page }]);
    }
    const file = parseFileName(sent?.click);
    if (file && (await getReleases()).some((release) => release.version === file.version && release[file.platform])) {
      await countOnce(headers, `click ${fileName(file)}`, [{ kind: "click", name: fileName(file) }]);
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) console.error("A visit could not be counted:", error);
  }
  return done();
}

/** Two letters from Vercel, which knows the country of an internet address. Empty on your own PC. */
function countryOf(headers: Headers): string {
  const code = headers.get("x-vercel-ip-country") ?? "";
  return /^[A-Z]{2}$/.test(code) ? code : "";
}

function done(): Response {
  return new Response(null, { status: 204 });
}
