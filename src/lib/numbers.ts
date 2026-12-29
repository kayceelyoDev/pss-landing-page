import { createHash } from "node:crypto";
import { databaseReady, query } from "./database.ts";
import { visitorId } from "./limits.ts";
import { isAtLeast } from "./parse-release.ts";
import { platforms, type Platform } from "./parse-report.ts";
import { parseFileName, type GameFileName, type GameStart } from "./parse-visit.ts";

/** `first` and `played` come from the game itself, the others from the website. */
export type Kind = "visitor" | "source" | "country" | "device" | "page" | "click" | "first" | "played";

type Entry = { kind: Kind; name: string };

const TODAY = "(now() at time zone 'Asia/Manila')::date";

/** Different people can share an internet address, but hardly more than this in a day; more is a program making up visitors. */
const VISITORS_PER_ADDRESS_PER_DAY = 200;

/** Visits can be left out with COUNT_VISITS=off, to save hours of a free database. */
export function countsVisits(): boolean {
  return databaseReady() && process.env.COUNT_VISITS !== "off";
}

/** Adds one to each entry, if this visitor did not do `what` before today. */
export async function countOnce(headers: Headers, what: string, entries: Entry[]): Promise<void> {
  const place = visitorId(headers);
  const day = new Date().toISOString().slice(0, 10);
  // The day is part of it, so a visitor cannot be followed from one day to the next.
  const who = createHash("sha256").update(`${place} ${day} ${headers.get("user-agent")}`).digest("hex").slice(0, 32);
  await query(
    `with old as (
      delete from seen where day < ${TODAY} - 1
    ), fresh as (
      insert into seen (day, what, who, place)
      select ${TODAY}, $1, $2, $3
      where (select count(*) from seen where day = ${TODAY} and what = $1 and place = $3) < ${VISITORS_PER_ADDRESS_PER_DAY}
      on conflict do nothing returning day
    )
    insert into counts (day, kind, name, amount)
    select fresh.day, entry.kind, entry.name, 1 from fresh, unnest($4::text[], $5::text[]) as entry (kind, name)
    on conflict (day, kind, name) do update set amount = counts.amount + 1`,
    [what, who, place, entries.map((entry) => entry.kind), entries.map((entry) => entry.name)],
  );
}

export function fileName({ platform, version }: GameFileName): string {
  return `${platform} ${version}`;
}

/** The game was opened. It sends this at most once a day, with `first` until it got through once. */
export async function countGame(start: GameStart): Promise<void> {
  const kinds: Kind[] = start.first ? ["played", "first"] : ["played"];
  await query(
    `insert into counts (day, kind, name, amount) select ${TODAY}, kind, $2, 1 from unnest($1::text[]) as kind
    on conflict (day, kind, name) do update set amount = counts.amount + 1`,
    [kinds, fileName(start)],
  );
}

export type Named = { name: string; amount: number };

/** One column of a chart: a day, or a month when all time is shown */
export type Column = { from: string; visitors: number; played: number };

export type Numbers = {
  /** Most first */
  lists: Record<Kind, Named[]>;
  columns: Column[];
  /** Days from the first counted day in this time until today */
  days: number;
};

/** `days` counts back from today; null is all time. */
export async function readNumbers(days: number | null): Promise<Numbers> {
  const since = `day > ${TODAY} - coalesce($1::integer, 100000)`;
  const step = days === null ? "month" : "day";
  const [totals, columns, range] = await Promise.all([
    query<Named & { kind: Kind }>(
      `select kind, name, sum(amount)::integer as amount from counts where ${since} group by kind, name order by amount desc, name`,
      [days],
    ),
    // Days without any visit get a column too, so quiet days can be seen.
    query<Column>(
      `select to_char(step, 'YYYY-MM-DD') as "from",
        coalesce(sum(amount) filter (where kind = 'visitor'), 0)::integer as visitors,
        coalesce(sum(amount) filter (where kind = 'played'), 0)::integer as played
      from generate_series(
        date_trunc('${step}', coalesce(${TODAY} - $1::integer + 1, (select min(day) from counts), ${TODAY})::timestamp),
        ${TODAY}::timestamp, interval '1 ${step}') as step
      left join counts on date_trunc('${step}', day::timestamp) = step
      group by step order by step`,
      [days],
    ),
    query<{ days: number }>(`select coalesce(${TODAY} - min(day) + 1, 1)::integer as days from counts where ${since}`, [days]),
  ]);

  const lists: Numbers["lists"] = { visitor: [], source: [], country: [], device: [], page: [], click: [], first: [], played: [] };
  for (const { kind, name, amount } of totals) lists[kind].push({ name, amount });
  return { lists, columns, days: range[0]?.days ?? 1 };
}

export function sum(list: Named[]): number {
  return list.reduce((total, { amount }) => total + amount, 0);
}

export function byPlatform(list: Named[]): string {
  return Object.entries(platforms)
    .map(([platform, label]) => `${label} ${sum(list.filter(({ name }) => name.startsWith(`${platform} `))).toLocaleString("en")}`)
    .join(", ");
}

/** Players of one day: on the newest version, and still on an older one */
export type UpdateDay = { day: string; updated: number; older: number };

/** How far the players are with a version, newest day first. `since` is the day it came out, as 2026-12-29. Days without players are left out. */
export async function readUpdateDays(platform: Platform, version: string, since: string, mostDays: number): Promise<UpdateDay[]> {
  const rows = await query<Named & { day: string }>(
    `select to_char(day, 'YYYY-MM-DD') as day, name, amount from counts
    where kind = 'played' and day >= $1::date and day > ${TODAY} - $2::integer order by day desc`,
    [since, mostDays],
  );
  const days = new Map<string, UpdateDay>();
  for (const { day, name, amount } of rows) {
    const game = parseFileName(name);
    if (game?.platform !== platform) continue;
    const one = days.get(day) ?? { day, updated: 0, older: 0 };
    one[isAtLeast(game.version, version) ? "updated" : "older"] += amount;
    days.set(day, one);
  }
  return [...days.values()];
}

/** The last day a game told that it was opened, as 2026-12-24, or null */
export async function lastGameDay(): Promise<string | null> {
  const rows = await query<{ day: string | null }>("select to_char(max(day), 'YYYY-MM-DD') as day from counts where kind = 'played'");
  return rows[0]?.day ?? null;
}
