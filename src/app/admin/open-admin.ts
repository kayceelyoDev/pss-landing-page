import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { loginAddress } from "@/lib/admin-address";
import { changeMark } from "@/lib/change-mark";
import { databaseReady } from "@/lib/database";
import { countUnread, notify } from "@/lib/notifications";
import { getReleases, releasesRepo } from "@/lib/releases";
import { countReceipts } from "@/lib/receipts";
import { countByStatus } from "@/lib/reports";

/** The numbers in the side bar */
export type Badges = { reports: number; receipts: number; notifications: number };

/** What every admin page gives to its frame. `mark` changes when anything in the admin changes. */
export type Opened = Badges & { mark: string };

/** Every admin page starts with this. Without a login it goes to the login page, and from there back to `here`. */
export async function openAdmin(here: string): Promise<Opened> {
  if (!databaseReady() || !(await isAdmin())) redirect(loginAddress(here));
  // Before the page reads anything, so a change in the meantime is noticed at the next look.
  const mark = await readMark();
  const [statuses, receipts, notifications] = await Promise.all([countByStatus(), countReceipts(), countUnread()]);
  return { reports: statuses.new, receipts: receipts.waiting, notifications, mark };
}

/** Also takes in the versions and how often GitHub handed them out. */
export async function readMark(): Promise<string> {
  const releases = await getReleases().catch(() => []);
  await tellNewVersion(releases[0]?.version);
  const files = releases.map(({ version, windows, android }) => [version, windows?.downloads, android?.downloads].join(" "));
  return [await changeMark(), ...files].join("/");
}

/** Told by this server already, so an open admin page does not write to the database every few seconds. */
let told = "";

/** GitHub does not tell the website about a new version, so it is noticed when you open the admin. */
async function tellNewVersion(version: string | undefined): Promise<void> {
  if (!releasesRepo() || !version || version === told) return;
  await notify({
    kind: "version",
    title: `Version ${version} is on the website`,
    link: "/admin/versions",
    once: `version ${version}`,
  });
  told = version;
}
