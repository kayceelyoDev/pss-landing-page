import assert from "node:assert/strict";
import { test } from "node:test";

delete process.env.DATABASE_URL;
delete process.env.VERCEL;
process.env.LOCAL_DATABASE_FOLDER = "memory://";

const { changeMark } = await import("./change-mark.ts");
const { query } = await import("./database.ts");
const { countGame } = await import("./numbers.ts");
const { listNotifications, notify, setRead } = await import("./notifications.ts");
const receipts = await import("./receipts.ts");
const reports = await import("./reports.ts");

test("the mark changes with everything the admin shows, and only then", async () => {
  let before = await changeMark();
  assert.equal(await changeMark(), before);

  async function changes(what: string, action: () => Promise<unknown>) {
    await action();
    const after = await changeMark();
    assert.notEqual(after, before, what);
    assert.equal(await changeMark(), after, `${what}, asked again`);
    before = after;
  }

  let id = 0;
  await changes("a new report", async () => {
    id = await reports.addReport({ what: "The horn is silent", doing: "", platform: "windows", version: "1.0", ship: "", device: "", email: "" }, null);
  });
  await changes("another status", () => reports.updateReport(id, { status: "working", priority: "normal", note: "" }));
  await changes("another priority", () => reports.changeReports([id], { priority: "high" }));
  await changes("a note", () => reports.updateReport(id, { status: "working", priority: "high", note: "Look at the bus" }));
  await changes("a notification", () => notify({ kind: "report", title: "Bug report", link: "/admin/reports" }));
  await changes("a read notification", async () => setRead((await listNotifications({})).notifications[0]?.id ?? 0, true));
  let receipt = 0;
  await changes("a donation receipt", async () => {
    receipt = await receipts.addReceipt({ words: "", email: "" }, new Uint8Array([0xff, 0xd8, 0xff]));
  });
  await changes("a done receipt", () => receipts.setReceiptDone(receipt, true));
  await changes("a deleted receipt", () => receipts.deleteReceipt(receipt));
  await changes("a player", () => countGame({ platform: "windows", version: "1.0", first: true }));
  await changes("a deleted report", () => reports.deleteReports([id]));

  await query("select 1");
  assert.equal(await changeMark(), before);
});
