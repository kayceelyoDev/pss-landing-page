import assert from "node:assert/strict";
import { test } from "node:test";
import { maySendReceipt } from "./limits.ts";
import { parseReceipt } from "./parse-receipt.ts";
import * as receipts from "./receipts.ts";

// A real Postgres, but only in memory: nothing here touches your own data.
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
process.env.LOCAL_DATABASE_FOLDER = "memory://";

const { query } = await import("./database.ts");

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(values)) data.set(name, value);
  return data;
}

test("email and message may be left out, but a wrong email is told", () => {
  assert.deepEqual(parseReceipt(form({})), { receipt: { words: "", email: "" } });
  assert.deepEqual(parseReceipt(form({ words: " Ana \r\n", email: " ana@example.com " })), { receipt: { words: "Ana", email: "ana@example.com" } });
  const errors = (values: Record<string, string>) => {
    const parsed = parseReceipt(form(values));
    return "errors" in parsed ? Object.keys(parsed.errors) : [];
  };
  assert.deepEqual(errors({ email: "ana@example" }), ["email"]);
  assert.deepEqual(errors({ words: "x".repeat(1001), email: `${"x".repeat(200)}@a.ph` }), ["words", "email"]);
  assert.deepEqual(errors({ leave_empty: "spam" }), ["form"]);
});

test("receipts are saved, marked as done and deleted with their picture", async () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0, 7]);
  const first = await receipts.addReceipt({ words: "Ana'); drop table receipts;--", email: "ana@example.com" }, jpeg);
  const second = await receipts.addReceipt({ words: "", email: "" }, jpeg);
  assert.deepEqual((await receipts.listReceipts(false)).receipts.map((r) => r.id), [second, first]);
  assert.deepEqual(await receipts.getReceiptPicture(first), Buffer.from(jpeg));
  assert.ok((await receipts.getReceipt(first))?.createdAt instanceof Date);

  assert.equal(await receipts.setReceiptDone(first, true), true);
  assert.deepEqual(await receipts.countReceipts(), { waiting: 1, done: 1 });
  assert.deepEqual((await receipts.listReceipts(true)).receipts.map((r) => [r.id, r.done]), [[first, true]]);
  assert.equal(await receipts.setReceiptDone(first, false), true);
  assert.deepEqual(await receipts.countReceipts(), { waiting: 2, done: 0 });

  await receipts.deleteReceipt(first);
  assert.equal(await receipts.getReceipt(first), null);
  assert.equal(await receipts.getReceiptPicture(first), null);
  assert.equal(await receipts.setReceiptDone(first, true), false);
});

test("a receipt goes away 30 days after it is done, and one that waits stays", async () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff]);
  const [old, recent, waiting] = [await receipts.addReceipt({ words: "old", email: "" }, jpeg), await receipts.addReceipt({ words: "recent", email: "" }, jpeg), await receipts.addReceipt({ words: "waiting", email: "" }, jpeg)];
  await query("update receipts set done_at = now() - interval '31 days' where id = $1", [old]);
  await query("update receipts set done_at = now() - interval '29 days' where id = $1", [recent]);
  await query("update receipts set created_at = now() - interval '90 days' where id = $1", [waiting]);
  await receipts.forgetOldReceipts();
  assert.deepEqual([await receipts.getReceipt(old), (await receipts.getReceipt(recent))?.id, (await receipts.getReceipt(waiting))?.id], [null, recent, waiting]);
});

test("a long list comes in pages, and one visitor is stopped after 10 receipts", async () => {
  await query("delete from receipts");
  for (let i = 0; i < receipts.RECEIPTS_PER_PAGE + 3; i++) await receipts.addReceipt({ words: "", email: "" }, new Uint8Array([0xff, 0xd8, 0xff]));
  const pages = [await receipts.listReceipts(false), await receipts.listReceipts(false, 2)];
  assert.deepEqual(pages.map((page) => [page.receipts.length, page.more]), [[receipts.RECEIPTS_PER_PAGE, true], [3, false]]);

  const sent = [];
  for (let i = 0; i < 11; i++) sent.push(await maySendReceipt("a"));
  assert.deepEqual([sent[9], sent[10], await maySendReceipt("b")], [true, false, true]);
});
