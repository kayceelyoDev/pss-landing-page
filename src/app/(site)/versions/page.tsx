import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DownloadButtons } from "@/components/download-buttons";
import { ReleaseNotes } from "@/components/release-notes";
import { SceneFilm } from "@/components/scene-film";
import { SiteHeader } from "@/components/site-header";
import sunset from "@/images/sunset.jpg";
import { formatDate, type Release } from "@/lib/parse-release";
import { getReleases } from "@/lib/releases";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Versions",
  description: "Every version of Philippines Ship Simulator, what changed, and how to install it on Windows and Android.",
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
          <DownloadButtons release={latest} look="glass" />
        </div>
      </div>

      <main id="main" className={`wrap ${styles.main}`}>
        <section aria-label={`What changed in version ${latest.version}`}>
          <ReleaseNotes release={latest} />
          <Checksums release={latest} />
        </section>

        <section id="install" className={styles.install}>
          <h2>How to install</h2>
          <div className={styles.columns}>
            <div>
              <h3>Windows</h3>
              <ol>
                <li>Unzip the file into any folder.</li>
                <li>Open PSS.exe.</li>
                <li>If Windows warns about an unknown app, choose More info, then Run anyway.</li>
              </ol>
            </div>
            <div>
              <h3>Android</h3>
              <ol>
                <li>Open the downloaded APK file on your phone.</li>
                <li>Allow your browser to install apps when Android asks.</li>
                <li>To update later, install the new APK over the old one.</li>
              </ol>
            </div>
          </div>
          <p className={styles.problem}>
            Something not working? <Link href="/report">Report a bug</Link>
          </p>
        </section>

        {older.length > 0 && (
          <section>
            <h2>Older versions</h2>
            <ul className={styles.older}>
              {older.map((release) => (
                <li key={release.version} id={`v${release.version}`}>
                  <div>
                    <h3 className={styles.number}>{release.version}</h3>
                    <p>{released(release)}</p>
                  </div>
                  <div className={styles.olderNotes}>
                    <ReleaseNotes release={release} />
                    {(release.windows || release.android) && <DownloadButtons release={release} look="solid" short />}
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
