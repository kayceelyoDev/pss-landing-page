import assert from "node:assert/strict";
import { test } from "node:test";
import { deviceOf, DIRECT, isPage, isRobot, parseFileName, parseGameStart, sourceOf } from "./parse-visit.ts";

const facebookApp = "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/500.0;]";

test("people are told from robots", () => {
  assert.equal(isRobot(facebookApp), false);
  assert.equal(isRobot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36 Edg/143.0"), false);
  for (const robot of ["", "Mozilla/5.0 (compatible; Googlebot/2.1)", "facebookexternalhit/1.1", "curl/8.0"]) assert.equal(isRobot(robot), true, robot);
});

test("devices", () => {
  assert.equal(deviceOf(facebookApp), "Android");
  assert.equal(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)"), "iPhone or iPad");
});

test("the many addresses of one website get one name", () => {
  for (const host of ["l.facebook.com", "m.facebook.com", "facebook.com", "com.facebook.katana"]) assert.equal(sourceOf(host, null), "Facebook", host);
  assert.equal(sourceOf("www.google.com.ph", null), "Google");
  assert.equal(sourceOf("www.example.org", null), "example.org");
  assert.equal(sourceOf("notfacebook.com", null), "notfacebook.com");
});

test("no source, a strange one, or the website itself count as direct", () => {
  for (const host of ["", undefined, 5, "<b>", "a".repeat(80), "pss.example"]) assert.equal(sourceOf(host, "pss.example:443"), DIRECT);
});

test("only real pages and files are read", () => {
  assert.equal(isPage("/versions"), true);
  assert.equal(isPage("/terms"), true);
  assert.equal(isPage("constructor"), false);
  assert.deepEqual(parseFileName("windows 0.5"), { platform: "windows", version: "0.5" });
  for (const bad of ["windows", "mac 0.5", "windows 0.5 x", "windows <b>", null]) assert.equal(parseFileName(bad), null);
});

test("what the game sends", () => {
  assert.deepEqual(parseGameStart({ platform: "android", version: "0.4", first: true }), { platform: "android", version: "0.4", first: true });
  assert.equal(parseGameStart({ platform: "android", version: "0.4", first: "yes" })?.first, false);
  for (const bad of [null, "x", {}, { platform: "android" }, { platform: "android", version: "a b" }]) assert.equal(parseGameStart(bad), null);
});
