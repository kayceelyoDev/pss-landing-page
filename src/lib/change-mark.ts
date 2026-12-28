import { query } from "./database.ts";

/**
 * A short text that is different as soon as anything the admin shows has changed: a report, a donation receipt, a notification, a count,
 * or the day. The open admin page asks for it again and again, so it is one small question to the database.
 */
export async function changeMark(): Promise<string> {
  const rows = await query<{ mark: string }>(
    `select md5(concat_ws('/',
      (select string_agg(concat_ws(' ', id, status, priority, md5(note)), ',' order by id) from reports),
      (select concat_ws(' ', count(*), max(id), count(done_at)) from receipts),
      (select concat_ws(' ', count(*), max(id), count(read_at)) from notifications),
      (select sum(amount) from counts),
      (now() at time zone 'Asia/Manila')::date
    )) as mark`,
  );
  return rows[0]?.mark ?? "";
}
