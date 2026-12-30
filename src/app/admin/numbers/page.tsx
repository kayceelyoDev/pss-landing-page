import type { Metadata } from "next";
import Link from "@/components/link";
import { byPlatform, countsVisits, fileName, readNumbers, sum, type Column, type Kind, type Named } from "@/lib/numbers";
import { platforms, type Platform } from "@/lib/parse-report";
import { countryName, gameName, pages, parseFileName } from "@/lib/parse-visit";
import { getReleases } from "@/lib/releases";
import { siteSettings } from "@/lib/site-settings";
import admin from "../admin.module.css";
import { BarList } from "../bar-list";
import { LinkBusy } from "../busy";
import { ColumnChart } from "../column-chart";
import { openAdmin } from "../open-admin";
import { Figure, format, Panel } from "../panels";
import styles from "../panels.module.css";
import { Shell } from "../shell";

export const metadata: Metadata = { title: "Numbers" };

const ranges = { "1": "Today", "7": "7 days", "30": "30 days", all: "All time" } as const;
type Range = keyof typeof ranges;

export default async function NumbersPage({ searchParams }: PageProps<"/admin/numbers">) {
  const { days } = await searchParams;
  const range: Range = typeof days === "string" && Object.hasOwn(ranges, days) ? (days as Range) : "30";
  const badges = await openAdmin(`/admin/numbers?days=${range}`);
  const [now, always, releases, settings] = await Promise.all([
    readNumbers(range === "all" ? null : Number(range)),
    readNumbers(null),
    // Without an answer from GitHub, everything else can still be shown.
    getReleases().catch(() => null),
    siteSettings(),
  ]);
  const { lists } = now;
  const visitors = sum(lists.visitor);
  const clicks = sum(lists.click);

  const columns = now.columns.map((column) => ({ ...column, label: columnLabel(column, range) }));
  const steps = range === "all" ? "month" : "day";

  return (
    <Shell title="Numbers" badges={badges}>
      <nav className={admin.tabs} aria-label="Time">
        {Object.entries(ranges).map(([value, label]) => (
          <Link key={value} href={`/admin/numbers?days=${value}`} aria-current={value === range ? "page" : undefined}>
            {label}
            <LinkBusy />
          </Link>
        ))}
      </nav>

      <section className={styles.figures} aria-label="Most important numbers">
        <Figure label="Games opened for the first time" value={sum(lists.first)} large>
          {byPlatform(lists.first)}. Each one was downloaded, installed and started.
        </Figure>
        <Figure label="Download clicks" value={clicks}>
          {byPlatform(lists.click)}
          {visitors >= clicks && clicks > 0 && `. That is ${Math.round((clicks / visitors) * 100)} for every 100 visitors`}
        </Figure>
        <Figure label="Website visitors" value={visitors}>
          {countsVisits() && settings.countVisits ? "Each person counts once a day" : "Counting visits is turned off"}
        </Figure>
        <Figure label={range === "1" ? "Players today" : "Players on an average day"} value={Math.round(sum(lists.played) / now.days)}>
          {byPlatform(lists.played)} in all
        </Figure>
      </section>

      {range !== "1" && (
        <div className={styles.pair}>
          <Panel title={`Website visitors per ${steps}`}>
            <ColumnChart unit="visitors" columns={columns.map(({ label, visitors }) => ({ label, amount: visitors }))} />
          </Panel>
          <Panel title={range === "all" ? "Games played per month" : "Players per day"}>
            <ColumnChart
              unit={range === "all" ? "games played" : "players"}
              columns={columns.map(({ label, played }) => ({ label, amount: played }))}
            />
          </Panel>
        </div>
      )}

      <Panel title="Every version, all time">
        <Versions lists={always.lists} releases={releases} />
      </Panel>

      <div className={styles.lists}>
        <BarList title="Where visitors came from" list={lists.source} />
        <BarList title="Country" list={lists.country} name={countryName} />
        <BarList title="Device" list={lists.device} />
        <BarList title="Pages read" list={lists.page} name={(page) => pages[page as keyof typeof pages] ?? page} />
        <BarList title="Versions being played" list={lists.played} name={gameName} />
      </div>

      <p className={styles.notes}>
        Your own visits from this browser are not counted, and known robots are left out. People who turned off the game&apos;s report,
        or play without internet, are missing. Someone who removes the Android game and installs it again counts as a new first time.
      </p>
    </Shell>
  );
}

type Releases = Awaited<ReturnType<typeof getReleases>> | null;

/** GitHub only knows its total so far, so this table is always about all time. */
function Versions({ lists, releases }: { lists: Record<Kind, Named[]>; releases: Releases }) {
  const github = new Map<string, number>();
  for (const release of releases ?? []) {
    for (const platform of Object.keys(platforms) as Platform[]) {
      const file = release[platform];
      if (!file) continue;
      const name = fileName({ platform, version: file.version });
      github.set(name, (github.get(name) ?? 0) + file.downloads);
    }
  }
  const amount = (list: Named[], name: string) => list.find((item) => item.name === name)?.amount ?? 0;
  const names = [...new Set([...github.keys(), ...lists.click.map((c) => c.name), ...lists.first.map((f) => f.name)])].sort((a, b) =>
    versionOf(b).localeCompare(versionOf(a), "en", { numeric: true }) || b.localeCompare(a),
  );

  return (
    <>
      {names.length === 0 ? (
        <p className={styles.small}>This fills up when a version can be downloaded, or when somebody opens the game.</p>
      ) : (
        <div className={styles.scroll}>
          <table>
            <thead>
              <tr>
                <th scope="col">Version</th>
                <th scope="col">Clicks</th>
                <th scope="col">GitHub downloads</th>
                <th scope="col">Opened for the first time</th>
              </tr>
            </thead>
            <tbody>
              {names.map((name) => (
                <tr key={name}>
                  <th scope="row">{gameName(name)}</th>
                  <td>{format(amount(lists.click, name))}</td>
                  <td>{github.has(name) ? format(github.get(name) ?? 0) : "–"}</td>
                  <td>{format(amount(lists.first, name))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!releases && <p className={styles.small}>GitHub did not answer, so its downloads are missing now.</p>}
    </>
  );
}

function versionOf(name: string): string {
  return parseFileName(name)?.version ?? "";
}

function columnLabel({ from }: Column, range: Range): string {
  const options: Intl.DateTimeFormatOptions = range === "all" ? { month: "long", year: "numeric" } : { day: "numeric", month: "short" };
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(`${from}T00:00:00Z`));
}
