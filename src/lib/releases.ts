import { localReleases } from "@/content/releases";
import { repoName, toReleases, type GitHubRelease, type Release } from "./parse-release";

/** How long, in seconds, a page may be shown before GitHub is asked again. */
const REFRESH_SECONDS = 300;

/** The repository with the game files as owner/name. Empty until GITHUB_RELEASES_REPO is set. */
export function releasesRepo(): string {
  return repoName(process.env.GITHUB_RELEASES_REPO);
}

/**
 * All versions, newest first, from GitHub Releases when GITHUB_RELEASES_REPO is set.
 * If GitHub cannot be reached this throws on purpose: Next.js then keeps showing the last good page.
 */
export async function getReleases(): Promise<[Release, ...Release[]]> {
  const repo = releasesRepo();
  if (!repo) return localReleases;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    throw new Error(`GITHUB_RELEASES_REPO must look like owner/name, but it is "${repo}"`);
  }

  const api = process.env.GITHUB_API_URL ?? "https://api.github.com";
  const response = await fetch(`${api}/repos/${repo}/releases?per_page=100`, {
    headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    next: { revalidate: REFRESH_SECONDS },
  });
  if (!response.ok) {
    throw new Error(`GitHub answered ${response.status} for the releases of ${repo}. Is the repository public?`);
  }

  const [first, ...rest] = toReleases((await response.json()) as GitHubRelease[]);
  return first ? [first, ...rest] : localReleases;
}

/** The page on GitHub with all game files. Null until GITHUB_RELEASES_REPO is set. */
export function releasesPage(): string | null {
  const repo = releasesRepo();
  return repo ? `https://github.com/${repo}/releases` : null;
}
