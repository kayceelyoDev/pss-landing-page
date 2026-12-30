import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { ReportForm } from "@/components/report-form";
import { SiteHeader } from "@/components/site-header";
import { shipsIn } from "@/content/ships";
import fog from "@/images/fog.jpg";
import { databaseReady } from "@/lib/database";
import { getReleases } from "@/lib/releases";
import { siteSettings } from "@/lib/site-settings";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Report a bug",
  description: "Tell the maker of Philippines Ship Simulator what went wrong in the game.",
};

export default async function ReportPage() {
  const [releases, { reportsOpen }] = await Promise.all([getReleases(), siteSettings()]);

  return (
    <>
      <div className={styles.top}>
        <Image src={fog} alt="" fill preload quality={85} sizes="100vw" placeholder="blur" className={styles.picture} />
        <SiteHeader />
        <div className={`wrap ${styles.topWords}`}>
          <h1>Report a bug</h1>
          <p>Tell me what went wrong, and I can fix it in a later version.</p>
        </div>
      </div>

      <main id="main" className={`wrap ${styles.main}`}>
        {databaseReady() && reportsOpen ? (
          <ReportForm versions={releases.map((release) => release.version)} ships={shipsIn(releases[0].version).map((ship) => ship.name)} />
        ) : (
          <p className={styles.closed}>Bug reports are closed for now. Come back in a few days.</p>
        )}
        <aside className={styles.tips}>
          <h2>What helps most</h2>
          <ul>
            <li>One bug in each report.</li>
            <li>What you pressed just before it happened.</li>
            <li>Whether it happens every time or only sometimes.</li>
            <li>A screenshot, if the problem can be seen.</li>
          </ul>
          <p>
            Only the maker of the game can read your report. <Link href="/terms#privacy">What happens with your data</Link>
          </p>
        </aside>
      </main>
    </>
  );
}
