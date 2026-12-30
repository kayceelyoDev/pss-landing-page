import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { DownloadLink, OlderDownloads, TermsNotice } from "@/components/download-buttons";
import { ReleaseNotes } from "@/components/release-notes";
import { SceneFilm } from "@/components/scene-film";
import { SiteHeader } from "@/components/site-header";
import sunset from "@/images/sunset.jpg";
import { formatDate, type Release } from "@/lib/parse-release";
import { getReleases } from "@/lib/releases";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Versions",
  description: "Every version of Philippines Ship Simulator, and what changed.",
};

export default async function VersionsPage() {
  const [latest, ...older] = await getReleases();

  return (
    <>
      <div className={styles.top}>
        <Image src={sunset} alt="" fill preload quality={85} sizes="100vw" placeholder="blur" className={styles.picture} />
        <SceneFilm name="sunset" className={styles.picture} />
        <SiteHeader />
        <div className={`wrap ${styles.topWords}`}>
          <div>
            <h1>Version {latest.version}</h1>
            <p>Newest version, {released(latest)}</p>
          </div>
          <DownloadLink release={latest} look="glass" />
        </div>
      </div>

      <main id="main" className={`wrap ${styles.main}`}>
        <section aria-label={`What changed in version ${latest.version}`}>
          <ReleaseNotes release={latest} />
          <Checksums release={latest} />
          <p className={styles.problem}>
            <Link href="/download#install">How to install</Link>
            <Link href="/report">Report a bug</Link>
          </p>
        </section>

        {older.length > 0 && (
          <section>
            <h2>Older versions</h2>
            <TermsNotice />
            <ul className={styles.older}>
              {older.map((release) => (
                <li key={release.version} id={`v${release.version}`}>
                  <div>
                    <h3 className={styles.number}>{release.version}</h3>
                    <p>{released(release)}</p>
                  </div>
                  <div className={styles.olderNotes}>
                    <ReleaseNotes release={release} />
                    <OlderDownloads release={release} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}

function released(release: Release): string {
  return `${formatDate(release.date)}.${release.testBuild ? " Test build." : ""}`;
}

/** Lets careful people check that a download arrived whole. */
function Checksums({ release }: { release: Release }) {
  const files = [release.windows, release.android].filter((file) => file?.sha256);
  if (files.length === 0) return null;
  return (
    <details className={styles.checksums}>
      <summary>Check your download (SHA-256)</summary>
      <dl>
        {files.map((file) => (
          <div key={file?.name}>
            <dt>{file?.name}</dt>
            <dd>{file?.sha256}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
