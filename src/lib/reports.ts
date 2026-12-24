import { query } from "./database.ts";
import { statuses, type NewReport, type Platform, type Status } from "./parse-report.ts";

export type Report = NewReport & {
  id: number;
  createdAt: Date;
  status: Status;
  note: string;
  hasScreenshot: boolean;
};

export type ReportFilter = {
  status?: Status;
  platform?: Platform;
  version?: string;
  search?: string;
  /** Only reports with a lower number, for the next page */
  before?: number;
};

export const PAGE_SIZE = 50;

const COLUMNS = `id, created_at as "createdAt", status, platform, version, what, doing, ship, device, email, note,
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

/** Newest first. `more` tells if there are older ones after this page. */
export async function listReports(filter: ReportFilter): Promise<{ reports: Report[]; more: boolean }> {
  const rows = await query<Report>(
    `select ${COLUMNS} from reports
    where ($1::text is null or status = $1)
      and ($2::text is null or platform = $2)
      and ($3::text is null or version = $3)
      and ($4::text is null or id::text = $4
        or position(lower($4) in lower(concat_ws(' ', what, doing, ship, device, email, note))) > 0)
      and ($5::integer is null or id < $5)
    order by id desc limit ${PAGE_SIZE + 1}`,
    [
      filter.status ?? null,
      filter.platform ?? null,
      filter.version ?? null,
      filter.search || null,
      filter.before ?? null,
    ],
  );
  return { reports: rows.slice(0, PAGE_SIZE), more: rows.length > PAGE_SIZE };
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
export async function updateReport(id: number, status: Status, note: string): Promise<boolean> {
  const rows = await query("update reports set status = $2, note = $3 where id = $1 returning id", [id, status, note]);
  return rows.length > 0;
}

export async function deleteReport(id: number): Promise<void> {
  await query("delete from reports where id = $1", [id]);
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
