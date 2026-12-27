import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DownloadButtons, TermsNotice } from "@/components/download-buttons";
import { SceneFilm } from "@/components/scene-film";
import { SiteHeader } from "@/components/site-header";
import { install } from "@/content/install";
import bridge from "@/images/bridge.jpg";
import { formatDate } from "@/lib/parse-release";
import { platforms, type Platform } from "@/lib/parse-report";
import { getReleases, releasesPage } from "@/lib/releases";
import { openDonations } from "@/lib/site-settings";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Download",
  description: "Download Philippines Ship Simulator for Windows, free. Android comes later. What it needs, and how to install it.",
};

export default async function DownloadPage() {
  const [[latest], donations] = await Promise.all([getReleases(), openDonations()]);
  const github = releasesPage();

  return (
    <>
      <div className={styles.top}>
        <Image src={bridge} alt="" fill preload quality={85} sizes="100vw" placeholder="blur" className={styles.picture} />
        <SceneFilm name="bridge" className={styles.picture} />
        <SiteHeader />
        <div className={`wrap ${styles.topWords}`}>
          <div>
            <h1>Download the game</h1>
            <p>
              Free. Version {latest.version}, {formatDate(latest.date)}.{latest.testBuild && " Test build."}
            </p>
          </div>
          <div className={styles.get}>
            <DownloadButtons release={latest} />
            <TermsNotice />
          </div>
        </div>
      </div>

      <main id="main" className={`wrap ${styles.main}`}>
        <div id="install" className={styles.columns}>
          {(Object.keys(platforms) as Platform[]).map((platform) => (
            <section key={platform} data-platform={platform}>
              <h2>{platforms[platform]}</h2>
              {platform === "android" && !latest.android ? (
                <p>The PC version comes first. The Android version will be here when it is ready.</p>
              ) : (
                <>
                  <h3>What you need</h3>
                  <ul>
                    {install[platform].needs.map((need) => (
                      <li key={need}>{need}</li>
                    ))}
                  </ul>
                  <h3>How to install</h3>
                  <ol>
                    {install[platform].steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </>
              )}
            </section>
          ))}
        </div>

        <div className={styles.more}>
          <p>There is no version for iPhone, iPad or Mac.</p>
          <p>
            <Link href="/versions">See what is new in version {latest.version}</Link>
          </p>
          {github && (
            <p>
              <a href={github}>All files on GitHub</a>
            </p>
          )}
          <p>
            Something not working? <Link href="/report">Report a bug</Link>
          </p>
          {donations && (
            <p>
              Want to help the game? <Link href="/donate">Donate</Link>
            </p>
          )}
        </div>
      </main>
    </>
  );
}
