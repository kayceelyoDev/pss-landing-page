import type { Metadata } from "next";
import { MIN_PASSWORD } from "@/lib/admin";
import { readDonations } from "@/lib/donations";
import { countsVisits } from "@/lib/numbers";
import { SESSION_SECONDS } from "@/lib/session-token";
import { readSettings } from "@/lib/settings";
import { checkSystem } from "@/lib/system";
import styles from "../admin.module.css";
import { openAdmin } from "../open-admin";
import { Panel } from "../panels";
import { Shell } from "../shell";
import { DonationsForm } from "./donations-form";
import { OtherDevices } from "./other-devices";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const badges = await openAdmin("/admin/settings");
  const [settings, donations, system] = await Promise.all([readSettings(), readDonations(), checkSystem()]);

  return (
    <Shell title="Settings" badges={badges}>
      <div className={styles.settings}>
        <SettingsForm settings={settings} visitsLocked={!countsVisits()} />
        <DonationsForm donations={donations} />

        <Panel title="Login and password">
          <p>
            A login lasts {SESSION_SECONDS / 86_400} days on each browser. To change the password, change ADMIN_PASSWORD in Vercel, under
            Settings and Environment Variables, and deploy again. It needs at least {MIN_PASSWORD} letters. A new password logs out every
            browser.
          </p>
          <OtherDevices />
        </Panel>

        <Panel title="System">
          <dl className={styles.system}>
            {system.map((part) => (
              <div key={part.name}>
                <dt>{part.name}</dt>
                <dd>
                  <span data-good={part.good}>{part.good ? "Fine" : "To do"}</span> {part.text}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </Shell>
  );
}
