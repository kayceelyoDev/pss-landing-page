import type { Metadata } from "next";
import Link from "@/components/link";
import { fileName, readNumbers, type Named } from "@/lib/numbers";
import { platforms, UNKNOWN_VERSION, type Platform } from "@/lib/parse-report";
import { formatBytes, formatDate, type Release } from "@/lib/parse-release";
import { parseFileName } from "@/lib/parse-visit";
import { getReleases, releasesRepo } from "@/lib/releases";
import { writeAddress } from "@/lib/report-address";
import { bugsByVersion, type BugCount } from "@/lib/reports";
import styles from "../admin.module.css";
import { LinkBusy } from "../busy";
import { openAdmin } from "../open-admin";
import { format, Panel } from "../panels";
import panels from "../panels.module.css";
import { Shell } from "../shell";
import { UpdateProgress } from "./update-progress";

export const metadata: Metadata = { title: "Versions" };

/** Players can write any version in a report, so the list of versions without a release has an end. */
const MOST_OTHERS = 10;

export default async function VersionsPage() {
  const badges = await openAdmin("/admin/versions");
  const repo = releasesRepo();
  const [releases, always, week, bugs] = await Promise.all([
    getReleases().catch(() => null),
    readNumbers(null),
    readNumbers(7),
    bugsByVersion(),
  ]);
  const amount = (list: Named[], name: string) => list.find((item) => item.name === name)?.amount ?? 0;
  const known = new Set(releases?.map((release) => release.version));
  const { click, first, played } = always.lists;
  const names = [...click, ...first, ...played].map(({ name }) => parseFileName(name)?.version);
  const others = [...new Set([...names, ...bugs.map((bug) => bug.version)])]
    .filter((version): version is string => version !== undefined && version !== UNKNOWN_VERSION && !known.has(version))
    .sort((a, b) => b.localeCompare(a, "en", { numeric: true }))
    .slice(0, MOST_OTHERS);

  const table = (version: string, release?: Release) => (
    <div className={panels.scroll}>
      <table>
        <thead>
          <tr>
            <th scope="col">Game</th>
            <th scope="col">File</th>
            <th scope="col">Clicks</th>
            <th scope="col">GitHub downloads</th>
            <th scope="col">Automatic updates</th>
            <th scope="col">New players</th>
            <th scope="col">Played, last 7 days</th>
            <th scope="col">Open bugs</th>
          </tr>
        </thead>
        <tbody>
          {(Object.keys(platforms) as Platform[]).map((platform) => {
            const file = release?.[platform];
            const name = fileName({ platform, version });
            return (
              <tr key={platform}>
                <th scope="row">{platforms[platform]}</th>
                <td>{file ? <a href={file.url}>{file.version === version ? formatBytes(file.bytes) : `Still ${file.version}`}</a> : "No file"}</td>
                <td>{format(amount(click, name))}</td>
                <td>{file ? format(file.downloads) : "–"}</td>
                <td>{typeof release?.updates[platform] === "number" ? format(release.updates[platform]) : "–"}</td>
                <td>{format(amount(first, name))}</td>
                <td>{format(amount(week.lists.played, name))}</td>
                <td>
                  <Bugs bug={bugs.find((one) => one.version === version && one.platform === platform)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <Shell
      title="Versions"
      badges={badges}
      actions={
        repo && (
          <a href={`https://github.com/${repo}/releases/new`} target="_blank" className={styles.strong}>
            Add a version on GitHub
          </a>
        )
      }
    >
      {!repo && (
        <section className={styles.attention}>
          <h2>No game files are connected</h2>
          <p>
            These versions come from the website&apos;s own list and cannot be downloaded. Put the game files in a public GitHub repository
            and set GITHUB_RELEASES_REPO in Vercel. After that, every version you publish on GitHub shows up here and on the website.
          </p>
        </section>
      )}
      {!releases && <p className={styles.bad}>GitHub did not answer, so the files and dates are missing now.</p>}

      {releases && <UpdateProgress releases={releases} />}

      {releases?.map((release, index) => (
        <Panel
          key={release.version}
          title={`Version ${release.version}`}
          link={
            <span>
              {[index === 0 && "Newest", release.testBuild && "Test build", release.date && formatDate(release.date)].filter(Boolean).join(", ")}
            </span>
          }
        >
          {table(release.version, release)}
        </Panel>
      ))}
      {others.map((version) => (
        <Panel key={version} title={`Version ${version}`} link={<span>Not on the website</span>}>
          {table(version)}
        </Panel>
      ))}

      <p className={panels.notes}>
        New players opened the game for the first time, so they really installed it. Clicks and GitHub downloads can also come from people
        who never opened it. An automatic update is counted when a game that is already installed fetches the new version by itself.
      </p>
    </Shell>
  );
}

function Bugs({ bug }: { bug?: BugCount }) {
  if (!bug) return "0";
  const link = writeAddress({ status: "all", platform: bug.platform, version: bug.version });
  return (
    <Link href={link} className={styles.holdsBusy}>
      {bug.open} of {bug.total}
      <LinkBusy />
    </Link>
  );
}
