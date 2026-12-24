import type { Metadata } from "next";
import Link from "next/link";
import { adminPassword, isAdmin, MIN_PASSWORD } from "@/lib/admin";
import { cleanText, formatMoment, isPlatform, isStatus, platforms, statuses, versionName, type Status } from "@/lib/parse-report";
import { countByStatus, getReport, listReports, reportedVersions, type Report } from "@/lib/reports";
import { AdminHeader } from "./admin-header";
import styles from "./admin.module.css";
import { LoginForm } from "./login-form";
import { ReportEditor } from "./report-editor";

export const metadata: Metadata = { title: "Bug reports", robots: { index: false, follow: false } };

type Address = { status: Status | "all"; platform?: string; version?: string; q?: string; before?: string; report?: string };

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  if (!adminPassword()) return <NoPassword />;
  if (!(await isAdmin())) {
    return (
      <main id="main" className={styles.middle}>
        <LoginForm />
      </main>
    );
  }

  const here = readAddress(await searchParams);
  const [{ reports, more }, counts, versions, opened] = await Promise.all([
    listReports({
      status: here.status === "all" ? undefined : here.status,
      platform: isPlatform(here.platform) ? here.platform : undefined,
      version: here.version,
      search: here.q,
      before: toNumber(here.before),
    }),
    countByStatus(),
    reportedVersions(),
    here.report ? getReport(toNumber(here.report) ?? 0) : null,
  ]);
  const last = reports.at(-1);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const list = { ...here, report: undefined };

  return (
    <div className={styles.page}>
      <AdminHeader here="reports" />

      <main id="main" className={styles.columns} data-open={Boolean(here.report)}>
        <section className={styles.listSide} aria-label="All reports">
          <nav className={styles.tabs} aria-label="Status">
            {[...Object.entries(statuses), ["all", "All"] as const].map(([value, label]) => (
              <Link
                key={value}
                href={address({ ...list, before: undefined, status: value as Address["status"] })}
                aria-current={here.status === value ? "page" : undefined}
              >
                {label} <span>{value === "all" ? total : counts[value as Status]}</span>
              </Link>
            ))}
          </nav>

          <form className={styles.filters} action="/admin" role="search">
            <input type="hidden" name="status" value={here.status} />
            <input type="search" name="q" defaultValue={here.q} aria-label="Search the reports" placeholder="Search words or number" />
            <button type="submit" className={styles.main}>
              Search
            </button>
            <select name="platform" defaultValue={here.platform ?? ""} aria-label="Platform">
              <option value="">All platforms</option>
              {Object.entries(platforms).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select name="version" defaultValue={here.version ?? ""} aria-label="Version">
              <option value="">All versions</option>
              {versions.map((version) => (
                <option key={version} value={version}>
                  {versionName(version)}
                </option>
              ))}
            </select>
          </form>

          {reports.length > 0 ? (
            <ul className={styles.list}>
              {reports.map((report) => (
                <li key={report.id}>
                  <Link
                    href={address({ ...here, report: String(report.id) })}
                    scroll={false}
                    aria-current={report.id === opened?.id ? "true" : undefined}
                  >
                    <strong>{report.what}</strong>
                    <span>
                      {platforms[report.platform]}, {versionName(report.version).toLowerCase()}
                      {report.hasScreenshot && ", with screenshot"}
                    </span>
                    <span>
                      Number {report.id}, {formatMoment(report.createdAt)}
                      {here.status === "all" && `, ${statuses[report.status].toLowerCase()}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>
              {total === 0 ? "No reports yet. They show up here as soon as a player sends one." : "No reports match. Try another status or search."}
            </p>
          )}

          {(more || here.before) && (
            <p className={styles.pages}>
              {here.before && <Link href={address({ ...list, before: undefined })}>Newest reports</Link>}
              {more && last && <Link href={address({ ...list, before: String(last.id) })}>Older reports</Link>}
            </p>
          )}
        </section>

        <section className={styles.openSide} aria-label="Opened report">
          {here.report && (
            <Link href={address(list)} className={styles.back}>
              Back to the list
            </Link>
          )}
          {opened ? (
            <OpenedReport report={opened} listAddress={address(list)} />
          ) : (
            <p className={styles.empty}>{here.report ? "This report no longer exists." : "Choose a report to read it."}</p>
          )}
        </section>
      </main>
    </div>
  );
}

function OpenedReport({ report, listAddress }: { report: Report; listAddress: string }) {
  const facts = [
    ["Game", `${platforms[report.platform]}, ${versionName(report.version).toLowerCase()}`],
    ["Ship", report.ship],
    ["Phone or computer", report.device],
    ["Sent", formatMoment(report.createdAt)],
  ];
  const mail = `mailto:${encodeURIComponent(report.email)}?subject=${encodeURIComponent(`Your bug report number ${report.id}`)}`;
  const picture = `/admin/screenshot/${report.id}`;

  return (
    <article className={styles.report}>
      <h2>Report {report.id}</h2>
      <p className={styles.words}>{report.what}</p>
      {report.doing && (
        <>
          <h3>Before it happened</h3>
          <p className={styles.words}>{report.doing}</p>
        </>
      )}
      <dl className={styles.facts}>
        {facts.map(([name, value]) =>
          value ? (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
        {report.email && (
          <div>
            <dt>Email</dt>
            <dd>
              <a href={mail}>{report.email}</a>
            </dd>
          </div>
        )}
      </dl>
      {report.hasScreenshot && (
        <a href={picture} target="_blank" className={styles.picture}>
          {/* Private and already small, so it does not go through the picture service of Next.js. */}
          <img src={picture} alt={`Screenshot of report ${report.id}, opens in full size`} />
        </a>
      )}
      <ReportEditor key={report.id} id={report.id} status={report.status} note={report.note} listAddress={listAddress} />
    </article>
  );
}

function NoPassword() {
  return (
    <main id="main" className={styles.middle}>
      <div className={styles.login}>
        <h1>The admin page needs a password</h1>
        <p>
          Set ADMIN_PASSWORD to a password of at least {MIN_PASSWORD} letters. On your PC it goes in the file .env.local. Online, set it in
          Vercel under Environment Variables, then deploy again.
        </p>
      </div>
    </main>
  );
}

function readAddress(params: Record<string, string | string[] | undefined>): Address {
  const one = (name: string) => cleanText(params[name]) || undefined;
  const status = one("status");
  return {
    status: status === "all" || isStatus(status) ? status : "new",
    platform: one("platform"),
    version: one("version"),
    q: one("q"),
    before: one("before"),
    report: one("report"),
  };
}

function address(to: Address): string {
  const filled = Object.entries(to).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return `/admin?${new URLSearchParams(filled)}`;
}

/** Whole numbers the database can hold; anything else counts as not given. */
function toNumber(text: string | undefined): number | undefined {
  return text && /^\d{1,9}$/.test(text) ? Number(text) : undefined;
}
