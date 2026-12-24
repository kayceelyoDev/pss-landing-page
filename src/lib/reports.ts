import { query } from "./database.ts";
import { statuses, type NewReport, type Platform, type Priority, type Sort, type Status } from "./parse-report.ts";

export type Report = NewReport & {
  id: number;
  createdAt: Date;
  status: Status;
  priority: Priority;
  note: string;
  hasScreenshot: boolean;
};

const ORDER: Record<Sort, string> = {
  newest: "id desc",
  oldest: "id",
  priority: "array_position(array['high', 'normal', 'low'], priority), id desc",
};

export type ReportFilter = {
  status?: Status;
  platform?: Platform;
  version?: string;
  search?: string;
  sort?: Sort;
};

export const PAGE_SIZE = 50;
const LONGEST_EXPORT = 5000;

const COLUMNS = `id, created_at as "createdAt", status, priority, platform, version, what, doing, ship, device, email, note,
  exists (select 1 from screenshots s where s.report_id = reports.id) as "hasScreenshot"`;

/** Saves a report with its screenshot, both or neither, and gives its number. */
export async function addReport(report: NewReport, screenshot: Uint8Array | null): Promise<number> {
  const rows = await query<{ id: number }>(
    `with added as (
      insert into reports (platform, version, what, doing, ship, device, email)
      values ($1, $2, $3, $4, $5, $6, $7) returning id
    ), picture as (
      insert into screenshots (report_id, jpeg)
      select id, decode($8::text, 'base64') from added where $8::text is not null
    )
    select id from added`,
    [
      report.platform,
      report.version,
      report.what,
      report.doing,
      report.ship,
      report.device,
      report.email,
      screenshot && Buffer.from(screenshot).toString("base64"),
    ],
  );
  const id = rows[0]?.id;
  if (id === undefined) throw new Error("The database did not give the new report a number");
  return id;
}

const MATCHES = `($1::text is null or status = $1)
  and ($2::text is null or platform = $2)
  and ($3::text is null or version = $3)
  and ($4::text is null or id::text = $4
    or position(lower($4) in lower(concat_ws(' ', what, doing, ship, device, email, note))) > 0)`;

function filterValues({ status, platform, version, search }: ReportFilter): unknown[] {
  return [status ?? null, platform ?? null, version ?? null, search || null];
}

/** One page of reports, and how many match on all pages. Pages start at 1. */
export async function listReports(filter: ReportFilter, page = 1): Promise<{ reports: Report[]; total: number }> {
  const values = filterValues(filter);
  const [reports, count] = await Promise.all([
    query<Report>(
      `select ${COLUMNS} from reports where ${MATCHES} order by ${ORDER[filter.sort ?? "newest"]}
      limit ${PAGE_SIZE} offset ($5::integer - 1) * ${PAGE_SIZE}`,
      [...values, page],
    ),
    query<{ total: number }>(`select count(*)::integer as total from reports where ${MATCHES}`, values),
  ]);
  return { reports, total: count[0]?.total ?? 0 };
}

/** Every matching report, for a file. */
export async function allReports(filter: ReportFilter): Promise<Report[]> {
  return query<Report>(
    `select ${COLUMNS} from reports where ${MATCHES} order by ${ORDER[filter.sort ?? "newest"]} limit ${LONGEST_EXPORT}`,
    filterValues(filter),
  );
}

export async function getReport(id: number): Promise<Report | null> {
  const rows = await query<Report>(`select ${COLUMNS} from reports where id = $1`, [id]);
  return rows[0] ?? null;
}

export async function getScreenshot(id: number): Promise<Buffer<ArrayBuffer> | null> {
  const rows = await query<{ jpeg: string }>(
    "select encode(jpeg, 'base64') as jpeg from screenshots where report_id = $1",
    [id],
  );
  return rows[0] ? Buffer.from(rows[0].jpeg, "base64") : null;
}

/** False if the report no longer exists. */
export async function updateReport(id: number, change: { status: Status; priority: Priority; note: string }): Promise<boolean> {
  const rows = await query("update reports set status = $2, priority = $3, note = $4 where id = $1 returning id", [
    id,
    change.status,
    change.priority,
    change.note,
  ]);
  return rows.length > 0;
}

/** Changes many reports at once and tells how many. */
export async function changeReports(ids: number[], change: { status?: Status; priority?: Priority }): Promise<number> {
  const rows = await query(
    "update reports set status = coalesce($2, status), priority = coalesce($3, priority) where id = any($1::integer[]) returning id",
    [ids, change.status ?? null, change.priority ?? null],
  );
  return rows.length;
}

export async function deleteReports(ids: number[]): Promise<number> {
  return (await query("delete from reports where id = any($1::integer[]) returning id", [ids])).length;
}

export async function countByStatus(): Promise<Record<Status, number>> {
  const rows = await query<{ status: Status; count: number }>(
    "select status, count(*)::integer as count from reports group by status",
  );
  const counts = Object.fromEntries(Object.keys(statuses).map((s) => [s, 0])) as Record<Status, number>;
  for (const row of rows) counts[row.status] = row.count;
  return counts;
}

export async function reportedVersions(): Promise<string[]> {
  const rows = await query<{ version: string }>("select distinct version from reports order by version desc");
  return rows.map((row) => row.version);
}

export type BugCount = { version: string; platform: Platform; open: number; total: number };

/** Open means new, or being worked on. */
export async function bugsByVersion(): Promise<BugCount[]> {
  return query<BugCount>(
    `select version, platform, count(*) filter (where status in ('new', 'working'))::integer as open, count(*)::integer as total
    from reports group by version, platform`,
  );
}

export async function countUrgent(): Promise<number> {
  const rows = await query<{ count: number }>(
    "select count(*)::integer as count from reports where priority = 'high' and status in ('new', 'working')",
  );
  return rows[0]?.count ?? 0;
}
