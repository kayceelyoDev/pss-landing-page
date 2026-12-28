import { query } from "./database.ts";
import type { NewReceipt } from "./parse-receipt.ts";

export type Receipt = NewReceipt & { id: number; createdAt: Date; done: boolean };

export const RECEIPTS_PER_PAGE = 20;

/** The privacy part of the terms promises this. */
export const DAYS_KEPT = 30;

const COLUMNS = `id, created_at as "createdAt", words, email, done_at is not null as done`;

/** Receipts show names and money, so they do not stay longer than needed after they are done. */
export async function forgetOldReceipts(): Promise<void> {
  await query(`delete from receipts where done_at < now() - interval '${DAYS_KEPT} days'`);
}

export async function addReceipt({ words, email }: NewReceipt, jpeg: Uint8Array): Promise<number> {
  const rows = await query<{ id: number }>("insert into receipts (words, email, jpeg) values ($1, $2, decode($3, 'base64')) returning id", [
    words,
    email,
    Buffer.from(jpeg).toString("base64"),
  ]);
  const id = rows[0]?.id;
  if (id === undefined) throw new Error("The database did not give the new receipt a number");
  return id;
}

export async function listReceipts(done: boolean, page = 1): Promise<{ receipts: Receipt[]; more: boolean }> {
  const rows = await query<Receipt>(
    `select ${COLUMNS} from receipts where (done_at is not null) = $1 order by id desc
    limit ${RECEIPTS_PER_PAGE + 1} offset ($2::integer - 1) * ${RECEIPTS_PER_PAGE}`,
    [done, page],
  );
  return { receipts: rows.slice(0, RECEIPTS_PER_PAGE), more: rows.length > RECEIPTS_PER_PAGE };
}

export async function getReceipt(id: number): Promise<Receipt | null> {
  return (await query<Receipt>(`select ${COLUMNS} from receipts where id = $1`, [id]))[0] ?? null;
}

export async function getReceiptPicture(id: number): Promise<Buffer<ArrayBuffer> | null> {
  const rows = await query<{ jpeg: string }>("select encode(jpeg, 'base64') as jpeg from receipts where id = $1", [id]);
  return rows[0] ? Buffer.from(rows[0].jpeg, "base64") : null;
}

/** False if the receipt no longer exists. */
export async function setReceiptDone(id: number, done: boolean): Promise<boolean> {
  const rows = await query(
    "update receipts set done_at = case when $2::boolean then coalesce(done_at, now()) end where id = $1 returning id",
    [id, done],
  );
  return rows.length > 0;
}

export async function deleteReceipt(id: number): Promise<void> {
  await query("delete from receipts where id = $1", [id]);
}

/** How many wait for you, and how many are done. */
export async function countReceipts(): Promise<{ waiting: number; done: number }> {
  const rows = await query<{ waiting: number; done: number }>(
    "select count(*) filter (where done_at is null)::integer as waiting, count(done_at)::integer as done from receipts",
  );
  return rows[0] ?? { waiting: 0, done: 0 };
}
