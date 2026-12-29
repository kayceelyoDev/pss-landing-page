import assert from "node:assert/strict";
import { test } from "node:test";
import { query } from "./database.ts";
import { countGame, countOnce, readNumbers, readUpdateDays, sum } from "./numbers.ts";

// A real Postgres, but only in memory: nothing here touches your own numbers.
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
process.env.LOCAL_DATABASE_FOLDER = "memory://";

const from = (ip: string, agent = "Phone") => new Headers({ "x-real-ip": ip, "user-agent": agent });
const visit = (headers: Headers, source = "Facebook") =>
  countOnce(headers, "visit", [{ kind: "visitor", name: "" }, { kind: "source", name: source }]);

test("nothing counted yet is no error", async () => {
  for (const days of [1, 30, null]) {
    const numbers = await readNumbers(days);
    assert.deepEqual([numbers.days, sum(numbers.lists.visitor), numbers.columns.length], [1, 0, days ?? 1]);
  }
});

test("a person counts once a day, two phones behind one address count as two", async () => {
  await Promise.all([visit(from("1.1.1.1")), visit(from("1.1.1.1")), visit(from("1.1.1.1", "Other phone")), visit(from("2.2.2.2"), "Google")]);
  const { lists } = await readNumbers(1);
  assert.equal(sum(lists.visitor), 3);
  assert.deepEqual(lists.source, [{ name: "Facebook", amount: 2 }, { name: "Google", amount: 1 }]);
});

test("no address or phone name is stored", async () => {
  assert.ok(!JSON.stringify(await query("select * from seen")).match(/1\.1\.1\.1|phone/i));
});

test("one address cannot make up endless visitors", async () => {
  for (let i = 0; i < 230; i++) await visit(from("9.9.9.9", `Fake ${i}`), "Fake");
  assert.equal((await readNumbers(1)).lists.source.find((s) => s.name === "Fake")?.amount, 200);
});

test("the first opening counts as played too", async () => {
  await countGame({ platform: "android", version: "0.4", first: true });
  await countGame({ platform: "android", version: "0.4", first: false });
  const { lists } = await readNumbers(1);
  assert.deepEqual([lists.first, lists.played], [[{ name: "android 0.4", amount: 1 }], [{ name: "android 0.4", amount: 2 }]]);
});

test("older days stay outside a shorter time, and quiet days get a column", async () => {
  await query("insert into counts select (now() at time zone 'Asia/Manila')::date - 9, 'visitor', '', 50");
  await query("insert into seen select (now() at time zone 'Asia/Manila')::date - 9, 'visit', 'old', 'old'");
  const [week, month, all] = await Promise.all([readNumbers(7), readNumbers(30), readNumbers(null)]);
  assert.equal(sum(month.lists.visitor) - sum(week.lists.visitor), 50);
  assert.deepEqual([week.columns.length, month.columns.length], [7, 30]);
  assert.equal(month.columns.at(-10)?.visitors, 50);
  assert.equal(month.columns.at(-9)?.visitors, 0);
  assert.equal(month.days, 10);
  assert.equal(all.columns.reduce((total, column) => total + column.visitors, 0), sum(all.lists.visitor));
  await visit(from("3.3.3.3"));
  assert.equal((await query("select 1 from seen where who = 'old'")).length, 0);
});

test("players on the newest version are told apart from those on an older one", async () => {
  await query(`insert into counts select (now() at time zone 'Asia/Manila')::date - ago, 'played', name, amount from (values
    (0, 'windows 1.10.0', 6), (0, 'windows 1.9.0', 2), (0, 'windows 1.10.1', 1), (0, 'android 1.9.0', 90),
    (1, 'windows 1.10.0', 1), (1, 'windows 1.0', 3), (5, 'windows 1.9.0', 70)) as played (ago, name, amount)`);
  const [today, yesterday, before] = await query<{ day: string }>(
    "select to_char((now() at time zone 'Asia/Manila')::date - ago, 'YYYY-MM-DD') as day from generate_series(0, 2) as ago",
  );
  const wanted = [{ day: today!.day, updated: 7, older: 2 }, { day: yesterday!.day, updated: 1, older: 3 }];
  assert.deepEqual(await readUpdateDays("windows", "1.10.0", before!.day, 14), wanted);
  assert.deepEqual(await readUpdateDays("windows", "1.10.0", "2020-01-01", 1), wanted.slice(0, 1));
});
