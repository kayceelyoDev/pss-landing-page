import assert from "node:assert/strict";
import { test } from "node:test";
import * as news from "./notifications.ts";
import { endLoginsBefore, loginsCountFrom, parseSettings, readSettings, saveSettings, STANDARD } from "./settings.ts";

// A real Postgres, but only in memory: nothing here touches your own data.
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
process.env.LOCAL_DATABASE_FOLDER = "memory://";

const titles = async (filter: Parameters<typeof news.listNotifications>[0] = {}) =>
  (await news.listNotifications(filter)).notifications.map((item) => item.title);

test("settings start with the standard, and are kept after saving", async () => {
  assert.deepEqual(await readSettings(), STANDARD);
  await saveSettings({ ...STANDARD, noticeOn: true, notice: "Version 0.5 \"soon\"; drop table settings", tellLogins: false });
  await endLoginsBefore(1234);
  const settings = await readSettings();
  assert.deepEqual([settings.notice, settings.tellLogins, settings.tellReports], ['Version 0.5 "soon"; drop table settings', false, true]);
  assert.equal(await loginsCountFrom(), 1234);
});

test("settings of the wrong type or too long are made right", () => {
  const settings = parseSettings({ noticeOn: "yes", notice: ` a\n\n b\u0000 ${"x".repeat(300)}`, reportsOpen: false, other: 1 });
  assert.deepEqual([settings.noticeOn, settings.reportsOpen, settings.notice.length, "other" in settings], [false, false, 200, false]);
  assert.ok(settings.notice.startsWith("a b x"));
});

test("a kind that is turned off is not told, and one event is told once", async () => {
  await news.notify({ kind: "login", title: "Login", link: "/admin" });
  await news.notify({ kind: "version", title: "Version 0.5", link: "/admin/versions", once: "version 0.5" });
  await news.notify({ kind: "version", title: "Version 0.5", link: "/admin/versions", once: "version 0.5" });
  assert.deepEqual(await titles(), ["Version 0.5"]);
});

test("round numbers of players are told once", async () => {
  for (const total of [0, 1, 2, 9, 11, 12]) await news.tellPlayers(total);
  assert.deepEqual(await titles({ kind: "players" }), ["10 people have opened the game", "The first player opened the game"]);
});

test("news can be read, marked unread, and disappears with its report", async () => {
  await news.notify({ kind: "report", title: "Bug 7", link: news.reportLink(7) });
  await news.notify({ kind: "report", title: "Bug 8", link: news.reportLink(8) });
  assert.equal(await news.countUnread(), 5);
  assert.equal(await news.isUnreadReport(7), true);
  assert.equal(await news.readAboutReports([7]), true);
  assert.equal(await news.readAboutReports([7]), false);
  assert.ok(!(await titles({ unread: true })).includes("Bug 7"));

  const eight = (await news.listNotifications({ kind: "report" })).notifications.find((item) => item.title === "Bug 8");
  assert.equal(await news.setRead(eight?.id ?? 0, true), news.reportLink(8));
  await news.setRead(eight?.id ?? 0, false);
  assert.ok((await titles({ unread: true })).includes("Bug 8"));

  await news.forgetReports([8]);
  assert.deepEqual(await titles({ kind: "report" }), ["Bug 7"]);
  await news.readAll();
  assert.equal(await news.countUnread(), 0);
  assert.equal(await news.setRead(9999, true), null);
});
