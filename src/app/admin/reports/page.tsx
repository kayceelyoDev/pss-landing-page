import type { Metadata } from "next";
import Link from "@/components/link";
import { redirect } from "next/navigation";
import { isUnreadReport } from "@/lib/notifications";
import { formatMoment, platforms, sorts, statuses, versionName, type Status } from "@/lib/parse-report";
import { filterOf, readAddress, toNumber, writeAddress, type ReportAddress } from "@/lib/report-address";
import { countByStatus, getReport, listReports, PAGE_SIZE, reportedVersions } from "@/lib/reports";
import styles from "../admin.module.css";
import { LinkBusy } from "../busy";
import { openAdmin } from "../open-admin";
import { Shell } from "../shell";
import { ExportButton } from "./export-button";
import { Filters } from "./filters";
import { OpenedReport } from "./opened-report";
import { ReportList } from "./report-list";

export const metadata: Metadata = { title: "Bug reports" };

export default async function ReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const here = readAddress(await searchParams);
  const badges = await openAdmin(writeAddress(here));
  const page = toNumber(here.page) ?? 1;
  const id = toNumber(here.report);
  const [{ reports, total }, counts, versions, opened, unread] = await Promise.all([
    listReports(filterOf(here), page),
    countByStatus(),
    reportedVersions(),
    id ? getReport(id) : null,
    id ? isUnreadReport(id) : false,
  ]);
  const all = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const list: ReportAddress = { ...here, report: undefined };
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // The last page is gone after everything on it was deleted or changed.
  if (page > lastPage) redirect(writeAddress({ ...here, page: String(lastPage) }));

  return (
    <Shell
      title="Bug reports"
      badges={badges}
      actions={
        total > 0 && (
          <ExportButton address={writeAddress({ ...list, page: undefined }, "/admin/reports/export")} />
        )
      }
    >
      <div className={styles.split} data-open={Boolean(here.report)}>
        <section className={styles.listSide} aria-label="All reports">
          <nav className={styles.tabs} aria-label="Status">
            {[...Object.entries(statuses), ["all", "All"] as const].map(([value, label]) => (
              <Link
                key={value}
                href={writeAddress({ ...list, page: undefined, status: value as ReportAddress["status"] })}
                aria-current={here.status === value ? "page" : undefined}
              >
                {label} <span>{value === "all" ? all : counts[value as Status]}</span>
                <LinkBusy />
              </Link>
            ))}
          </nav>

          <Filters
            here={list}
            groups={[
              { name: "platform", label: "Platform", empty: "All platforms", options: Object.entries(platforms) },
              { name: "version", label: "Version", empty: "All versions", options: versions.map((version) => [version, versionName(version)]) },
              { name: "sort", label: "Order", options: Object.entries(sorts) },
            ]}
          />

          {reports.length > 0 ? (
            <ReportList
              key={writeAddress(list)}
              rows={reports.map((report) => ({
                id: report.id,
                href: writeAddress({ ...here, report: String(report.id) }),
                what: report.what,
                game: `${platforms[report.platform]}, ${versionName(report.version).toLowerCase()}`,
                sent: formatMoment(report.createdAt),
                status: report.status,
                priority: report.priority,
                hasScreenshot: report.hasScreenshot,
              }))}
              openedId={opened?.id}
            />
          ) : (
            <div className={styles.empty}>
              <p>{all === 0 ? "No reports yet. They show up here as soon as a player sends one." : "No reports match."}</p>
              {all > 0 && (
                <Link href="/admin/reports?status=all" className={styles.holdsBusy}>
                  Show all {all} reports
                  <LinkBusy />
                </Link>
              )}
            </div>
          )}

          {lastPage > 1 && (
            <nav className={styles.pages} aria-label="Pages">
              {page > 1 && <Link href={writeAddress({ ...list, page: String(page - 1) })}>Previous<LinkBusy /></Link>}
              <span>
                Page {page} of {lastPage}
              </span>
              {page < lastPage && <Link href={writeAddress({ ...list, page: String(page + 1) })}>Next<LinkBusy /></Link>}
            </nav>
          )}
        </section>

        {here.report && (
          <section className={styles.openSide} aria-label="Opened report">
            <Link href={writeAddress(list)} scroll={false} className={styles.back}>
              Close
              <LinkBusy />
            </Link>
            {opened ? (
              <OpenedReport key={opened.id} report={opened} unread={unread} listAddress={writeAddress(list)} />
            ) : (
              <p className={styles.empty}>This report no longer exists.</p>
            )}
          </section>
        )}
      </div>
    </Shell>
  );
}
