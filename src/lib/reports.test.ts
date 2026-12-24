import assert from "node:assert/strict";
import { test } from "node:test";
import { mayLogIn, forgetLogins, mayReport, visitorId } from "./limits.ts";
import type { NewReport } from "./parse-report.ts";
import * as reports from "./reports.ts";

// A real Postgres, but only in memory: nothing here touches your own reports.
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
process.env.LOCAL_DATABASE_FOLDER = "memory://";

const base: NewReport = { what: "Rope goes 100% through", doing: "", platform: "android", version: "0.4", ship: "MV Lite Ferry", device: "", email: "" };

test("reports are saved, found, changed and deleted with their screenshot", async () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0, 1, 2]);
  const first = await reports.addReport(base, jpeg);
  const second = await reports.addReport({ ...base, what: "Radar's black '); drop table reports;--", platform: "windows", version: "0.1" }, null);
  assert.equal(second, first + 1);

  const all = await reports.listReports({});
  assert.deepEqual(all.reports.map((r) => [r.id, r.hasScreenshot]), [[second, false], [first, true]]);
  assert.ok(all.reports[0]?.createdAt instanceof Date);
  assert.deepEqual(await reports.getScreenshot(first), Buffer.from(jpeg));
  assert.equal(await reports.getScreenshot(second), null);

  const ids = async (filter: reports.ReportFilter) => (await reports.listReports(filter)).reports.map((r) => r.id);
  assert.deepEqual(await ids({ platform: "android" }), [first]);
  assert.deepEqual(await ids({ version: "0.1" }), [second]);
  assert.deepEqual(await ids({ search: "LITE" }), [second, first]);
  assert.deepEqual(await ids({ search: "100%" }), [first]);
  assert.deepEqual(await ids({ search: "%" }), [first]);
  assert.deepEqual(await ids({ search: String(second) }), [second]);
  assert.deepEqual(await ids({ sort: "oldest" }), [first, second]);

  assert.equal(await reports.updateReport(first, { status: "fixed", priority: "high", note: "Done in 0.5" }), true);
  assert.deepEqual(await ids({ sort: "priority" }), [first, second]);
  assert.equal(await reports.countUrgent(), 0);
  assert.equal((await reports.getReport(first))?.note, "Done in 0.5");
  assert.deepEqual(await reports.countByStatus(), { new: 1, working: 0, fixed: 1, "not-a-bug": 0 });
  assert.deepEqual(await reports.reportedVersions(), ["0.4", "0.1"]);

  assert.equal(await reports.changeReports([first, second, 999], { status: "working" }), 2);
  assert.deepEqual((await reports.getReport(first))?.priority, "high");
  assert.equal(await reports.countUrgent(), 1);
  assert.deepEqual((await reports.bugsByVersion()).find((bug) => bug.version === "0.4"), { version: "0.4", platform: "android", open: 1, total: 1 });
  assert.deepEqual((await reports.allReports({ platform: "windows" })).map((r) => r.id), [second]);

  assert.equal(await reports.deleteReports([first]), 1);
  assert.equal(await reports.getReport(first), null);
  assert.equal(await reports.getScreenshot(first), null);
  assert.equal(await reports.updateReport(first, { status: "new", priority: "low", note: "" }), false);
});

test("a long list comes in pages", async () => {
  for (let i = 0; i < reports.PAGE_SIZE + 5; i++) await reports.addReport({ ...base, version: "9.9" }, null);
  const page = await reports.listReports({ version: "9.9" });
  assert.deepEqual([page.reports.length, page.total], [reports.PAGE_SIZE, reports.PAGE_SIZE + 5]);
  const next = await reports.listReports({ version: "9.9" }, 2);
  assert.deepEqual([next.reports.length, next.total], [5, reports.PAGE_SIZE + 5]);
});

test("one visitor is stopped after 20 reports, others are not", async () => {
  const sent = [];
  for (let i = 0; i < 21; i++) sent.push(await mayReport("a"));
  assert.deepEqual([sent[19], sent[20]], [true, false]);
  assert.equal(await mayReport("b"), true);
});

test("the whole site is stopped after 200 reports in a day", async () => {
  let allowed = 22;
  for (let i = 0; i < 200; i++) if (await mayReport(`visitor-${i}`)) allowed++;
  assert.equal(allowed, 200);
});

test("ten wrong passwords lock one visitor out, a right one clears the count", async () => {
  const tries = [];
  for (let i = 0; i < 11; i++) tries.push(await mayLogIn("a"));
  assert.deepEqual([tries[9], tries[10]], [true, false]);
  assert.equal(await mayLogIn("b"), true);
  await forgetLogins("a");
  assert.equal(await mayLogIn("a"), true);
});

test("addresses are scrambled, and one IPv6 home counts as one visitor", () => {
  const id = (ip: string) => visitorId(new Headers({ "x-real-ip": ip }));
  assert.ok(!id("203.0.113.7").includes("203"));
  assert.notEqual(id("203.0.113.7"), id("203.0.113.8"));
  assert.equal(id("2001:db8:1:2:aaaa::1"), id("2001:db8:1:2:bbbb::9"));
});
