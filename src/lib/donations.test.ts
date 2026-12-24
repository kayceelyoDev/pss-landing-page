import assert from "node:assert/strict";
import { test } from "node:test";
import { getCodePicture, readDonations, removeCode, renameCode, saveCode, saveDonationPage } from "./donations.ts";
import { DONATION_LIMITS, isWay, parseDonations, STANDARD_WORDS } from "./parse-donations.ts";
import { parseSettings, readSettings, saveSettings } from "./settings.ts";

// A real Postgres, but only in memory: nothing here touches your own donation page.
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
process.env.LOCAL_DATABASE_FOLDER = "memory://";

const jpeg = (last: number) => new Uint8Array([0xff, 0xd8, 0xff, 0, last]);

test("the donation page starts open, with the standard words and no QR code", async () => {
  assert.deepEqual(await readDonations(), { on: true, words: STANDARD_WORDS, codes: [] });
  assert.equal(await getCodePicture("gcash"), null);
});

test("QR codes are saved, renamed, replaced and removed", async () => {
  await renameCode("gcash", "Nobody");
  assert.deepEqual((await readDonations()).codes, []);

  await saveCode("maya", "", jpeg(1));
  await saveCode("gcash", "JU** D.", jpeg(2));
  const [gcash, maya] = (await readDonations()).codes;
  assert.deepEqual([gcash?.way, gcash?.holder, maya?.way, maya?.holder], ["gcash", "JU** D.", "maya", ""]);
  assert.deepEqual(await getCodePicture("gcash"), Buffer.from(jpeg(2)));

  await renameCode("gcash", "JUAN D.");
  assert.deepEqual((await readDonations()).codes[0], { ...gcash, holder: "JUAN D." });

  await saveCode("gcash", "JUAN D.", jpeg(3));
  assert.notEqual((await readDonations()).codes[0]?.mark, gcash?.mark);
  assert.deepEqual(await getCodePicture("gcash"), Buffer.from(jpeg(3)));

  await removeCode("gcash");
  assert.deepEqual((await readDonations()).codes.map((code) => code.way), ["maya"]);
});

test("donations and the other settings do not overwrite each other", async () => {
  await saveDonationPage(false, "Salamat!");
  await saveSettings(parseSettings({ noticeOn: true, notice: "Hello" }));
  const { on, words } = await readDonations();
  assert.deepEqual([on, words], [false, "Salamat!"]);
  assert.equal((await readSettings()).notice, "Hello");
});

test("the donation form is read", () => {
  const form = new FormData();
  form.set("on", "on");
  form.set("words", "   ");
  form.set("gcash-holder", `  Juan \n ${"d".repeat(100)}`);
  form.set("gcash-picture", new File([], ""));
  form.set("maya-picture", new File([jpeg(1)], "maya.jpg"));
  form.set("maya-remove", "on");
  const { on, words, codes } = parseDonations(form);
  assert.deepEqual([on, words], [true, STANDARD_WORDS]);
  assert.deepEqual(codes.map(({ way, picture, remove }) => [way, picture?.size, remove]), [["gcash", undefined, false], ["maya", 5, true]]);
  assert.equal(codes[0]?.holder.length, DONATION_LIMITS.holder);
  assert.ok(codes[0]?.holder.startsWith("Juan d"));
  assert.equal(parseDonations(new FormData()).on, false);
  for (const bad of ["paypal", "constructor", null]) assert.equal(isWay(bad), false);
});
