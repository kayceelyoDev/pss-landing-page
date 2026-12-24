import assert from "node:assert/strict";
import { test } from "node:test";
import { toCsv } from "./csv.ts";
import { filterOf, readAddress, toNumber, writeAddress } from "./report-address.ts";

test("commas, quotes and new lines stay inside their cell", () => {
  assert.equal(toCsv([["a,b", 'say "hi"', "two\nlines", "ñ"]]), '\ufeff"a,b","say ""hi""","two\nlines","ñ"\r\n');
});

test("words that look like a formula do not run", () => {
  assert.equal(toCsv([['=HYPERLINK("x")', "+1", "-2", "@x", " =1", "1-2"]]), `\ufeff"'=HYPERLINK(""x"")","'+1","'-2","'@x","' =1","1-2"\r\n`);
});

test("the address of the reports page is read and written, and junk is ignored", () => {
  assert.deepEqual(filterOf(readAddress({ status: "all", platform: "mac", sort: "constructor", q: " rope " })), {
    status: undefined, platform: undefined, version: undefined, search: "rope", sort: undefined,
  });
  assert.equal(readAddress({ status: "nothing" }).status, "new");
  assert.equal(writeAddress({ status: "new", q: "a&b", page: undefined }), "/admin/reports?status=new&q=a%26b");
  assert.deepEqual(["0", "7", "-1", "1e9", "99999999999", undefined].map((text) => toNumber(text)), [undefined, 7, undefined, undefined, undefined, undefined]);
});
