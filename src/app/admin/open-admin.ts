import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { loginAddress } from "@/lib/admin-address";
import { databaseReady } from "@/lib/database";
import { countUnread, notify } from "@/lib/notifications";
import { getReleases } from "@/lib/releases";
import { countByStatus } from "@/lib/reports";

/** The numbers in the side bar */
export type Badges = { reports: number; notifications: number };

/** Every admin page starts with this. Without a login it goes to the login page, and from there back to `here`. */
export async function openAdmin(here: string): Promise<Badges> {
  if (!databaseReady() || !(await isAdmin())) redirect(loginAddress(here));
  await tellNewVersion();
  const [statuses, notifications] = await Promise.all([countByStatus(), countUnread()]);
  return { reports: statuses.new, notifications };
}

/** GitHub does not tell the website about a new version, so it is noticed when you open the admin. */
async function tellNewVersion(): Promise<void> {
  if (!process.env.GITHUB_RELEASES_REPO) return;
  const releases = await getReleases().catch(() => null);
  if (!releases) return;
  const { version } = releases[0];
  await notify({
    kind: "version",
    title: `Version ${version} is on the website`,
    link: "/admin/versions",
    once: `version ${version}`,
  });
}
