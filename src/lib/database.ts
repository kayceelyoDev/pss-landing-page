import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";

export type Query = <Row>(text: string, values?: unknown[]) => Promise<Row[]>;

const TABLES = [
  `create table if not exists reports (
    id integer generated always as identity primary key,
    created_at timestamptz not null default now(),
    status text not null default 'new',
    platform text not null,
    version text not null,
    what text not null,
    doing text not null,
    ship text not null,
    device text not null,
    email text not null,
    note text not null default ''
  )`,
  `create table if not exists screenshots (
    report_id integer primary key references reports (id) on delete cascade,
    jpeg bytea not null
  )`,
  `create table if not exists attempts (
    kind text not null,
    who text not null,
    at timestamptz not null default now()
  )`,
  // How often something happened on one day (in the Philippines). No row is about one person.
  `create table if not exists counts (
    day date not null,
    kind text not null,
    name text not null,
    amount integer not null,
    primary key (day, kind, name)
  )`,
  // Who was already counted today, scrambled with a different secret every day. Kept for two days at most.
  `create table if not exists seen (
    day date not null,
    what text not null,
    who text not null,
    place text not null,
    primary key (day, what, who)
  )`,
  "alter table reports add column if not exists priority text not null default 'normal'",
  // Each value is JSON. A setting without a row has its standard value.
  `create table if not exists settings (
    name text primary key,
    value text not null
  )`,
  // `once` names an event that is told only one time, such as "version 0.5".
  `create table if not exists notifications (
    id integer generated always as identity primary key,
    created_at timestamptz not null default now(),
    kind text not null,
    title text not null,
    body text not null,
    link text not null,
    once text unique,
    read_at timestamptz
  )`,
  // The QR codes on the donation page, one for each way to give.
  `create table if not exists donation_codes (
    way text primary key,
    holder text not null,
    mark text not null,
    jpeg bytea not null
  )`,
  // Pictures that players send after a donation. Deleted some time after done_at.
  `create table if not exists receipts (
    id integer generated always as identity primary key,
    created_at timestamptz not null default now(),
    words text not null,
    email text not null,
    done_at timestamptz,
    jpeg bytea not null
  )`,
];

/** All in one trip to the database, because every new server starts with it. */
const SETUP = `do $setup$ begin ${TABLES.join("; ")}; end $setup$`;

/** Kept on globalThis, so a hot reload does not open the local database a second time. */
const shared = globalThis as { pssDatabase?: Promise<Query>; pssFolderIsMine?: boolean };

/** False only on Vercel before a database is connected: nothing written to disk is kept there. */
export function databaseReady(): boolean {
  return Boolean(process.env.DATABASE_URL) || !process.env.VERCEL;
}

export async function query<Row>(text: string, values: unknown[] = []): Promise<Row[]> {
  shared.pssDatabase ??= connect();
  let run: Query;
  try {
    run = await shared.pssDatabase;
  } catch (error) {
    // The next visitor tries again, instead of getting this failure until the server restarts.
    shared.pssDatabase = undefined;
    throw error;
  }
  return run<Row>(text, values);
}

async function connect(): Promise<Query> {
  if (!databaseReady()) throw new Error("DATABASE_URL is not set. Connect a Neon database to this project on Vercel.");
  const url = process.env.DATABASE_URL;
  const run = url ? await connectOnline(url) : await connectLocal();
  // Two servers starting together can both try to make a table. The second try then finds it there.
  await run(SETUP).catch(() => run(SETUP));
  return run;
}

async function connectOnline(url: string): Promise<Query> {
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(url, { fetchOptions: { cache: "no-store" } });
  return async <Row>(text: string, values: unknown[] = []) => (await sql.query(text, values)) as Row[];
}

/** A small Postgres inside this program, with its files in .data. */
async function connectLocal(): Promise<Query> {
  const { PGlite } = await import("@electric-sql/pglite");
  const folder = process.env.LOCAL_DATABASE_FOLDER || path.join(process.cwd(), ".data", "reports");
  if (!folder.startsWith("memory:")) {
    if (!shared.pssFolderIsMine) await claim(folder);
    shared.pssFolderIsMine = true;
    mkdirSync(folder, { recursive: true });
  }
  const db = await PGlite.create(folder);
  return async <Row>(text: string, values: unknown[] = []) => (await db.query<Row>(text, values)).rows;
}

/**
 * Two programs in one database folder lose reports and break it, and PGlite does not prevent that.
 * So each folder gets its own port number, which only one program can hold. The system frees it when the program ends.
 */
function claim(folder: string): Promise<void> {
  const port = 41_000 + (createHash("sha256").update(path.resolve(folder).toLowerCase()).digest().readUInt16BE() % 8_000);
  return new Promise((resolve, reject) => {
    const lock = createServer();
    lock.once("error", (cause) =>
      reject(new Error(`The reports in ${folder} are open in another program. Stop the other "npm run dev" or "npm start".`, { cause })),
    );
    lock.listen({ port, host: "127.0.0.1", exclusive: true }, () => {
      lock.unref();
      resolve();
    });
  });
}
