import { query } from "./database";
import { countsVisits, lastGameDay } from "./numbers";
import { formatBytes, formatDate } from "./parse-release";
import { getReleases } from "./releases";
import { siteUrl } from "./site";
import { siteSettings } from "./site-settings";

/** Not `good` means there is something for you to do. */
export type SystemPart = { name: string; good: boolean; text: string };

/** Neon's free plan holds 1 GB. */
const NEARLY_FULL_BYTES = 800_000_000;

export async function checkSystem(): Promise<SystemPart[]> {
  const repo = process.env.GITHUB_RELEASES_REPO?.trim();
  const [size, releases, gameDay, settings] = await Promise.all([
    query<{ bytes: number }>("select pg_database_size(current_database())::float8 as bytes"),
    repo ? getReleases().catch(() => null) : null,
    lastGameDay(),
    siteSettings(),
  ]);
  const files = releases?.flatMap(({ windows, android }) => [windows, android]).filter(Boolean).length ?? 0;

  return [
    { name: "Website address", good: true, text: siteUrl },
    databasePart(size[0]?.bytes ?? 0),
    { name: "Game files", good: files > 0, text: filesText(repo, releases !== null, files) },
    {
      name: "Reports from the game",
      good: gameDay !== null,
      text: gameDay ? `Last one on ${formatDate(gameDay)}` : "None yet. Fill in WEBSITE in play_count.gd in both games, then export them.",
    },
    {
      name: "Counting visits",
      good: true,
      text: !countsVisits() ? "Off, because COUNT_VISITS is off in Vercel" : settings.countVisits ? "On" : "Off, in the settings",
    },
    { name: "Bug report form", good: true, text: settings.reportsOpen ? "Open" : "Closed, in the settings" },
  ];
}

function databasePart(bytes: number): SystemPart {
  const used = `${formatBytes(bytes)} used`;
  if (!process.env.DATABASE_URL) return { name: "Database", good: true, text: `On this PC, ${used}` };
  if (bytes < NEARLY_FULL_BYTES) return { name: "Database", good: true, text: `Neon, ${used}. The free plan holds 1 GB.` };
  return { name: "Database", good: false, text: `Neon, ${used} of 1 GB. Delete old reports with screenshots to make room.` };
}

function filesText(repo: string | undefined, answered: boolean, files: number): string {
  if (!repo) return "Not connected, so nobody can download the game yet. Set GITHUB_RELEASES_REPO in Vercel.";
  if (!answered) return `GitHub did not answer for ${repo}`;
  if (files === 0) return `${repo} is connected, but no version has a file yet`;
  return `${repo}, ${files} ${files === 1 ? "file" : "files"} to download`;
}
