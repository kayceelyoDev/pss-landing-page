import type { Metadata } from "next";
import Link from "@/components/link";
import { byPlatform, readNumbers, sum, type Kind, type Numbers } from "@/lib/numbers";
import { listNotifications } from "@/lib/notifications";
import { formatMoment, platforms, versionName } from "@/lib/parse-report";
import { countUrgent, listReports } from "@/lib/reports";
import { checkSystem } from "@/lib/system";
import styles from "./admin.module.css";
import { LinkBusy } from "./busy";
import { ColumnChart } from "./column-chart";
import { openAdmin } from "./open-admin";
import { Figure, format, Panel } from "./panels";
import panels from "./panels.module.css";
import { Shell } from "./shell";
import { StatusText } from "./status-text";

export const metadata: Metadata = { title: { absolute: "Overview | PSS Admin" } };

const dayName = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export default async function OverviewPage() {
  const badges = await openAdmin("/admin");
  const [today, week, fortnight, latest, news, urgent, system] = await Promise.all([
    readNumbers(1),
    readNumbers(7),
    readNumbers(14),
    listReports({}),
    listNotifications({ unread: true }),
    countUrgent(),
    checkSystem(),
  ]);
  const todo = system.filter((part) => !part.good);

  return (
    <Shell title="Overview" badges={badges}>
      {(urgent > 0 || badges.receipts > 0 || todo.length > 0) && (
        <section className={styles.attention}>
          <h2>To do</h2>
          <ul>
            {urgent > 0 && (
              <li>
                <Link href="/admin/reports?status=all&sort=priority" className={styles.holdsBusy}>
                  {urgent === 1 ? "1 open bug has high priority" : `${urgent} open bugs have high priority`}
                  <LinkBusy />
                </Link>
              </li>
            )}
            {badges.receipts > 0 && (
              <li>
                <Link href="/admin/receipts" className={styles.holdsBusy}>
                  {badges.receipts === 1 ? "1 new donation receipt" : `${badges.receipts} new donation receipts`}
                  <LinkBusy />
                </Link>
              </li>
            )}
            {todo.map((part) => (
              <li key={part.name}>
                <strong>{part.name}:</strong> {part.text}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={panels.figures} aria-label="Today">
        <Today label="Players today" kind="played" today={today} week={week} large />
        <Today label="New players today" kind="first" today={today} week={week} />
        <Today label="Download clicks today" kind="click" today={today} week={week} />
        <Today label="Visitors today" kind="visitor" today={today} week={week} />
      </section>

      <div className={panels.pair}>
        <Panel title="Latest bug reports" link={<Link href="/admin/reports?status=all">All reports<LinkBusy /></Link>}>
          {latest.reports.length === 0 && <p className={panels.small}>No reports yet</p>}
          <ul className={styles.short}>
            {latest.reports.slice(0, 5).map((report) => (
              <li key={report.id}>
                <Link href={`/admin/reports?status=all&report=${report.id}`}>{report.what}<LinkBusy /></Link>
                <p>
                  <StatusText status={report.status} /> {platforms[report.platform]}, {versionName(report.version).toLowerCase()}
                </p>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Unread notifications" link={<Link href="/admin/notifications">All notifications<LinkBusy /></Link>}>
          {news.notifications.length === 0 && <p className={panels.small}>You have read everything</p>}
          <ul className={styles.short}>
            {news.notifications.slice(0, 5).map((item) => (
              <li key={item.id}>
                <Link href={item.link}>{item.title}<LinkBusy /></Link>
                <p>{formatMoment(item.createdAt)}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className={panels.pair}>
        <Panel title="Players, last 14 days">
          <ColumnChart unit="players" columns={fortnight.columns.map(({ from, played }) => ({ label: dayOf(from), amount: played }))} />
        </Panel>
        <Panel title="Website visitors, last 14 days">
          <ColumnChart unit="visitors" columns={fortnight.columns.map(({ from, visitors }) => ({ label: dayOf(from), amount: visitors }))} />
        </Panel>
      </div>
    </Shell>
  );
}

type TodayProps = { label: string; kind: Kind; today: Numbers; week: Numbers; large?: boolean };

function Today({ label, kind, today, week, large }: TodayProps) {
  const list = today.lists[kind];
  return (
    <Figure label={label} value={sum(list)} large={large}>
      {kind !== "visitor" && `${byPlatform(list)}. `}
      {format(sum(week.lists[kind]))} in the last 7 days
    </Figure>
  );
}

function dayOf(from: string): string {
  return dayName.format(new Date(`${from}T00:00:00Z`));
}
