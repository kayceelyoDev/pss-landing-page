import assert from "node:assert/strict";
import { test } from "node:test";
import { draftOf, readDraft, writeDraft } from "./report-draft.ts";

const DAY = 86_400_000;

test("a draft comes back for a week, without the email", () => {
  const form = new FormData();
  for (const [name, value] of Object.entries({ what: "Rope goes through", platform: "android", email: "juan@example.com", leave_empty: "x" })) form.set(name, value);
  const text = writeDraft(draftOf(form, true), 0);
  assert.ok(!text.includes("juan"));
  assert.deepEqual(readDraft(text, 6 * DAY), { fields: { what: "Rope goes through", platform: "android" }, hadPicture: true });
  assert.equal(readDraft(text, 8 * DAY), null);
});

test("nothing comes back without words, or from something broken", () => {
  assert.equal(readDraft(writeDraft({ fields: { platform: "android", what: "  " }, hadPicture: false }, 0), 1), null);
  for (const bad of [null, "", "{", "5", "null", "{}", '{"at":1,"fields":null}', '{"at":1,"fields":{"what":5}}']) assert.equal(readDraft(bad, 1), null, String(bad));
});
