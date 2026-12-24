import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanText, isJpeg, isPlatform, LIMITS, parseReport, TRAP_FIELD } from "./parse-report.ts";

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries({ what: "The horn keeps playing", platform: "windows", ...fields })) data.set(name, value);
  return data;
}

test("a short report is enough", () => {
  assert.deepEqual(parseReport(form({})), {
    report: { what: "The horn keeps playing", doing: "", platform: "windows", version: "unknown", ship: "", device: "", email: "" },
  });
});

test("missing words and platform are both named", () => {
  const result = parseReport(new FormData());
  assert.ok("errors" in result);
  assert.deepEqual(Object.keys(result.errors).sort(), ["platform", "what"]);
});

test("names every object has are not platforms", () => {
  assert.equal(isPlatform("constructor"), false);
  assert.equal(isPlatform("android"), true);
});

test("the limit counts a line ending as one letter", () => {
  const atLimit = "a\r\n".repeat(LIMITS.what / 2 - 1) + "ab";
  assert.ok("report" in parseReport(form({ what: atLimit })));
  assert.ok("errors" in parseReport(form({ what: `${"a".repeat(LIMITS.what)}b` })));
});

test("emails: empty and real ones pass, broken ones do not", () => {
  for (const email of ["", "juan@example.com", "a.b+c@mail.example.ph"]) assert.ok("report" in parseReport(form({ email })), email);
  for (const email of ["juan", "juan@example", "a b@c.d", "x@y.z\nBcc: q@r.s"]) assert.ok("errors" in parseReport(form({ email })), email);
});

test("a filled trap field is refused", () => {
  assert.ok("errors" in parseReport(form({ [TRAP_FIELD]: "x" })));
});

test("control characters are dropped, line breaks and other scripts stay", () => {
  assert.equal(cleanText(" a\u0000b\r\nc\td ñ 🚢 "), "ab\nc\td ñ 🚢");
});

test("only JPEG bytes count as a picture", () => {
  assert.equal(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), true);
  assert.equal(isJpeg(new TextEncoder().encode("<svg onload=alert(1)>")), false);
  assert.equal(isJpeg(new Uint8Array()), false);
});
