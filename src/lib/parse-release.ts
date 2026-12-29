/** Turns GitHub Releases into the versions shown on the site. No imports, so it can be tested alone. */

export type GameFile = {
  url: string;
  name: string;
  bytes: number;
  sha256: string | null;
  /** How often GitHub handed out this file, since it was uploaded */
  downloads: number;
};

export type Release = {
  version: string;
  /** ISO date */
  date: string;
  testBuild: boolean;
  added: string[];
  improved: string[];
  fixed: string[];
  windows: GameFile | null;
  android: GameFile | null;
  /** How often a game fetched the small update to this version by itself. null: this version has no small update */
  updates: { windows: number | null; android: number | null };
};

export type GitHubAsset = {
  name: string;
  size: number;
  browser_download_url: string;
  state?: string;
  digest?: string | null;
  download_count?: number;
};

export type GitHubRelease = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  body: string | null;
  assets: GitHubAsset[];
};

type Section = "added" | "improved" | "fixed";

const HEADINGS: Record<string, Section> = {
  new: "added",
  added: "added",
  better: "improved",
  improved: "improved",
  changed: "improved",
  fixed: "fixed",
  fixes: "fixed",
};

/** Reads "- item" lines under "## New", "## Better" and "## Fixed". Items before any heading count as new. */
export function parseNotes(body: string | null): Pick<Release, Section> {
  const notes: Record<Section, string[]> = { added: [], improved: [], fixed: [] };
  let section: Section | null = "added";
  for (const raw of (body ?? "").split(/\r?\n/)) {
    const line = raw.trim();
    const heading = /^#{1,6}\s+(.+?)[\s:]*$/.exec(line);
    if (heading?.[1]) {
      section = HEADINGS[heading[1].toLowerCase()] ?? null;
      continue;
    }
    const item = /^[-*+]\s+(.+)$/.exec(line);
    if (item?.[1] && section) notes[section].push(plain(item[1]));
  }
  return notes;
}

/** The site shows notes as plain text, so simple Markdown marks are taken off. */
function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`)/g, "")
    .trim();
}

function pickFile(assets: GitHubAsset[], endings: string[]): GameFile | null {
  for (const ending of endings) {
    const found = assets.find(
      (a) => a.name.toLowerCase().endsWith(ending) && (a.state ?? "uploaded") === "uploaded",
    );
    if (found) {
      return {
        url: found.browser_download_url,
        name: found.name,
        bytes: found.size,
        sha256: found.digest?.startsWith("sha256:") ? found.digest.slice(7) : null,
        downloads: found.download_count ?? 0,
      };
    }
  }
  return null;
}

/** The games fetch update-windows-1.1.0.pck by themselves. Nothing on the website links to it. */
function countUpdates(assets: GitHubAsset[], platform: string): number | null {
  const file = assets.find((a) => a.name.toLowerCase().startsWith(`update-${platform}-`) && a.name.toLowerCase().endsWith(".pck"));
  return file ? (file.download_count ?? 0) : null;
}

export function toRelease(gh: GitHubRelease): Release {
  return {
    version: gh.tag_name.replace(/^v(?=\d)/i, ""),
    date: gh.published_at ?? "",
    testBuild: gh.prerelease,
    ...parseNotes(gh.body),
    windows: pickFile(gh.assets, [".zip", ".exe"]),
    android: pickFile(gh.assets, [".apk"]),
    updates: { windows: countUpdates(gh.assets, "windows"), android: countUpdates(gh.assets, "android") },
  };
}

/** "owner/name", also from a pasted GitHub link. Empty when nothing is set. */
export function repoName(setting: string | undefined): string {
  const name = (setting ?? "").trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "");
  return /^([\w.-]+\/[\w.-]+?)(\.git)?(\/releases)?\/*$/.exec(name)?.[1] ?? name;
}

/** Compares versions such as 1.0.2 and 1.1 number by number. */
export function isAtLeast(version: string, wanted: string): boolean {
  const [have, need] = [version, wanted].map((text) => text.split(".").map((part) => Number.parseInt(part, 10) || 0));
  for (let i = 0; i < Math.max(have!.length, need!.length); i++) {
    const difference = (have![i] ?? 0) - (need![i] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return true;
}

/** Published releases, newest first. */
export function toReleases(list: GitHubRelease[]): Release[] {
  return list
    .filter((r) => !r.draft && r.published_at)
    .map(toRelease)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function formatBytes(bytes: number): string {
  return bytes >= 1e9 ? `${(bytes / 1e9).toFixed(2)} GB` : `${Math.max(1, Math.round(bytes / 1e6))} MB`;
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Manila",
  }).format(new Date(iso));
}
