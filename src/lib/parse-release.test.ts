import assert from "node:assert/strict";
import { test } from "node:test";
import { formatBytes, formatDate, isAtLeast, isNewFor, parseNotes, repoName, toReleases, versionWords, type GitHubRelease } from "./parse-release.ts";

const base: GitHubRelease = {
  tag_name: "v0.5",
  draft: false,
  prerelease: false,
  published_at: "2027-01-10T20:00:00Z",
  body: "",
  assets: [],
};

test("notes are sorted under their headings, as plain text", () => {
  const notes = parseNotes(
    "Hello\r\n## New\r\n- **Night** mode\r\n* [Map](https://x.y) of `Leyte`\r\n### Fixed:\r\n- Anchor\n## Known problems\n- Hidden\n## Better\n- Ropes",
  );
  assert.deepEqual(notes, { added: ["Night mode", "Map of Leyte"], improved: ["Ropes"], fixed: ["Anchor"] });
});

test("empty notes and items without a heading work", () => {
  assert.deepEqual(parseNotes(null), { added: [], improved: [], fixed: [] });
  assert.deepEqual(parseNotes("- One").added, ["One"]);
});

test("files are matched to their platform", () => {
  const [r] = toReleases([
    {
      ...base,
      assets: [
        { name: "notes.txt", size: 1, browser_download_url: "t" },
        { name: "PSS.APK", size: 597086337, browser_download_url: "a", digest: "sha256:abc", download_count: 7 },
        { name: "PSS-setup.exe", size: 5, browser_download_url: "e" },
        { name: "PSS-windows.zip", size: 1251578728, browser_download_url: "w" },
      ],
    },
  ]);
  assert.equal(r?.version, "0.5");
  assert.deepEqual(r?.android, { url: "a", name: "PSS.APK", version: "0.5", bytes: 597086337, sha256: "abc", downloads: 7 });
  assert.equal(r?.windows?.url, "w");
});

test("an update for one platform keeps the version of the other", () => {
  const files = (windows: string, android: string) => [
    { name: `PSS-Windows-${windows}.zip`, size: 1, browser_download_url: "w" },
    { name: `PSS-Android-${android}.apk`, size: 1, browser_download_url: "a" },
  ];
  const [apart, same] = toReleases([
    { ...base, tag_name: "v1.1.4", assets: files("1.1.3", "1.1.4") },
    { ...base, tag_name: "v1.1.3", published_at: "2027-01-09T00:00:00Z", assets: files("1.1.3", "1.1.3") },
  ]);
  assert.ok(apart && same);
  assert.equal(versionWords(apart), "Windows 1.1.3 and Android 1.1.4");
  assert.equal(versionWords(same), "Version 1.1.3");
  assert.deepEqual([isNewFor(apart, "windows"), isNewFor(apart, "android"), isNewFor(same, "windows")], [false, true, true]);
});

test("a file that is still uploading is not offered", () => {
  const [r] = toReleases([
    { ...base, assets: [{ name: "a.apk", size: 1, browser_download_url: "a", state: "starter" }] },
  ]);
  assert.equal(r?.android, null);
});

test("drafts are hidden and the newest comes first", () => {
  const list = toReleases([
    { ...base, tag_name: "0.4", published_at: "2026-12-23T00:00:00Z", prerelease: true },
    { ...base, tag_name: "0.6", draft: true, published_at: null },
    base,
  ]);
  assert.deepEqual(list.map((r) => [r.version, r.testBuild]), [["0.5", false], ["0.4", true]]);
});

test("sizes and Philippine dates", () => {
  assert.equal(formatBytes(597086337), "597 MB");
  assert.equal(formatBytes(1251578728), "1.25 GB");
  assert.equal(formatDate("2027-01-10T20:00:00Z"), "11 January 2027");
});

test("the repository may be a name or a pasted link", () => {
  for (const setting of [
    "me/pss-releases",
    " me/pss-releases ",
    "https://github.com/me/pss-releases",
    "https://github.com/me/pss-releases.git",
    "https://github.com/me/pss-releases/releases/",
    "github.com/me/pss-releases/",
  ]) {
    assert.equal(repoName(setting), "me/pss-releases", setting);
  }
  assert.equal(repoName("me/releases"), "me/releases");
  assert.equal(repoName(""), "");
  assert.equal(repoName(undefined), "");
});

test("versions are compared number by number", () => {
  assert.deepEqual(
    [isAtLeast("1.1.0", "1.1.0"), isAtLeast("1.1", "1.1.0"), isAtLeast("1.10", "1.9.9"), isAtLeast("2", "1.1.0"), isAtLeast("1.0.2", "1.1.0"), isAtLeast("0.4", "1.1.0")],
    [true, true, true, true, false, false],
  );
});

test("small updates are counted apart from the full game", () => {
  const [r] = toReleases([
    {
      ...base,
      assets: [
        { name: "update-windows-0.5.pck", size: 5, browser_download_url: "u", download_count: 41 },
        { name: "update.json", size: 1, browser_download_url: "j", download_count: 900 },
        { name: "PSS-Windows-0.5.zip", size: 9, browser_download_url: "w", download_count: 7 },
      ],
    },
  ]);
  assert.deepEqual([r?.updates, r?.windows?.downloads], [{ windows: 41, android: null }, 7]);
});
