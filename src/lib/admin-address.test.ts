import assert from "node:assert/strict";
import { test } from "node:test";
import { adminAddress, loginAddress } from "./admin-address.ts";

test("after the login only real admin pages open", () => {
  for (const good of ["/admin", "/admin/settings", "/admin/reports?status=all&report=12"]) assert.equal(adminAddress(good), good);
  const bad = [
    undefined, ["/admin/settings"], "", "https://evil.example/admin", "//evil.example/admin", "/\\evil.example/admin", "\t//evil.example/admin",
    "javascript:alert(1)", "/admin/../report", "/admin/login?to=/admin", "/admin/reports/export", "/administrator", "/", `/admin?q=${"a".repeat(600)}`,
  ];
  for (const address of bad) assert.equal(adminAddress(address), "/admin", String(address));
});

test("the login remembers the page", () => {
  assert.equal(loginAddress("/admin"), "/admin/login");
  const address = "/admin/reports?status=all&q=a b";
  assert.equal(adminAddress(new URL(loginAddress(address), "http://here").searchParams.get("to")), "/admin/reports?status=all&q=a%20b");
});
