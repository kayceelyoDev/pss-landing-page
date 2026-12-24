import assert from "node:assert/strict";
import { test } from "node:test";
import { checkToken, makeToken, SESSION_SECONDS, startOf } from "./session-token.ts";

const now = 1_800_000_000_000;
const token = makeToken("correct horse battery", now);

test("a login lasts until it ends", () => {
  assert.equal(checkToken(token, "correct horse battery", now), true);
  assert.equal(checkToken(token, "correct horse battery", now + SESSION_SECONDS * 1000), false);
});

test("a new password ends old logins", () => {
  assert.equal(checkToken(token, "another password", now), false);
});

test("a changed or made-up login is refused", () => {
  const [expires, signature] = token.split(".");
  assert.equal(checkToken(`${Number(expires) + 1}.${signature}`, "correct horse battery", now), false);
  for (const bad of ["", ".", "abc", `${expires}.`, `${expires}`]) assert.equal(checkToken(bad, "correct horse battery", now), false, bad);
});

test("a login tells when it began", () => {
  assert.equal(startOf(token), now);
});
