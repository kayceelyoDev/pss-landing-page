import { query } from "./database.ts";
import { readSettings, type Settings } from "./settings.ts";

export const kinds = { report: "Bug reports", donation: "Donations", players: "Players", version: "Versions", login: "Logins" } as const;
export type NotificationKind = keyof typeof kinds;

const SWITCH: Record<NotificationKind, keyof Settings> = {
  report: "tellReports",
  donation: "tellDonations",
  players: "tellPlayers",
  version: "tellVersions",
  login: "tellLogins",
};

export type News = {
  kind: NotificationKind;
  title: string;
  body?: string;
  /** The admin page to open */
  link: string;
  /** With the same `once`, only the first one is kept. */
  once?: string;
};

export type Notification = { id: number; createdAt: Date; kind: NotificationKind; title: string; body: string; link: string; read: boolean };

export const NOTIFICATIONS_PER_PAGE = 30;
const KEPT = "180 days";

export function isKind(value: unknown): value is NotificationKind {
  return typeof value === "string" && Object.hasOwn(kinds, value);
}

export function reportLink(id: number): string {
  return `/admin/reports?status=all&report=${id}`;
}

export function receiptLink(id: number): string {
  return `/admin/receipts?receipt=${id}`;
}

/** Adds a notification, unless you turned off this kind. It never fails: what happened matters more than telling it. */
export async function notify({ kind, title, body = "", link, once }: News): Promise<void> {
  try {
    if (!(await readSettings())[SWITCH[kind]]) return;
    await query(
      `with old as (delete from notifications where created_at < now() - interval '${KEPT}' and (once is null or once like 'wrong %'))
      insert into notifications (kind, title, body, link, once) values ($1, $2, $3, $4, $5) on conflict do nothing`,
      [kind, title, body, link, once ?? null],
    );
  } catch (error) {
    console.error("A notification could not be saved:", error);
  }
}

export async function listNotifications(
  filter: { unread?: boolean; kind?: NotificationKind },
  page = 1,
): Promise<{ notifications: Notification[]; more: boolean }> {
  const rows = await query<Notification>(
    `select id, created_at as "createdAt", kind, title, body, link, read_at is not null as read from notifications
    where (not $1::boolean or read_at is null) and ($2::text is null or kind = $2)
    order by id desc limit ${NOTIFICATIONS_PER_PAGE + 1} offset ($3::integer - 1) * ${NOTIFICATIONS_PER_PAGE}`,
    [filter.unread ?? false, filter.kind ?? null, page],
  );
  return { notifications: rows.slice(0, NOTIFICATIONS_PER_PAGE), more: rows.length > NOTIFICATIONS_PER_PAGE };
}

export async function countUnread(): Promise<number> {
  const rows = await query<{ count: number }>("select count(*)::integer as count from notifications where read_at is null");
  return rows[0]?.count ?? 0;
}

/** Marks one as read or unread and gives its link, or null if it is gone. */
export async function setRead(id: number, read: boolean): Promise<string | null> {
  const rows = await query<{ link: string }>(
    "update notifications set read_at = case when $2::boolean then coalesce(read_at, now()) end where id = $1 returning link",
    [id, read],
  );
  return rows[0]?.link ?? null;
}

export async function readAll(): Promise<void> {
  await query("update notifications set read_at = now() where read_at is null");
}

/** The news about these pages was seen. True if any of it was still unread. */
export async function readAbout(links: string[]): Promise<boolean> {
  const rows = await query("update notifications set read_at = now() where read_at is null and link = any($1::text[]) returning id", [links]);
  return rows.length > 0;
}

export async function readAboutReports(ids: number[]): Promise<boolean> {
  return readAbout(ids.map(reportLink));
}

export async function isUnreadReport(id: number): Promise<boolean> {
  return (await query("select 1 from notifications where read_at is null and link = $1", [reportLink(id)])).length > 0;
}

export async function forgetAbout(links: string[]): Promise<void> {
  await query("delete from notifications where link = any($1::text[])", [links]);
}

export async function forgetReports(ids: number[]): Promise<void> {
  await forgetAbout(ids.map(reportLink));
}

const MILESTONES = [1, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10_000, 25_000, 50_000, 100_000];

/** Tells when the game reached a round number of people who opened it. */
export async function tellPlayers(total: number): Promise<void> {
  const reached = MILESTONES.findLast((milestone) => milestone <= total);
  if (!reached) return;
  await notify({
    kind: "players",
    title: reached === 1 ? "The first player opened the game" : `${reached.toLocaleString("en")} people have opened the game`,
    link: "/admin/numbers?days=all",
    once: `players ${reached}`,
  });
}
