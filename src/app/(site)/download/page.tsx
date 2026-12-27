import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DownloadButtons, TermsNotice } from "@/components/download-buttons";
import { SceneFilm } from "@/components/scene-film";
import { SiteHeader } from "@/components/site-header";
import { install } from "@/content/install";
import { always, specs, tested } from "@/content/specs";
import bridge from "@/images/bridge.jpg";
import { formatDate } from "@/lib/parse-release";
import { platforms, type Platform } from "@/lib/parse-report";
import { getReleases } from "@/lib/releases";
import { openDonations } from "@/lib/site-settings";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Download",
  description: "Download Philippines Ship Simulator for Windows, free. Android comes later. What it needs, and how to install it.",
};

export default async function DownloadPage() {
  const [[latest], donations] = await Promise.all([getReleases(), openDonations()]);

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
                    {platform === "windows" && (
                      <li>
                        <a href="#specs">What your PC needs for each graphics setting</a>
                      </li>
                    )}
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

        <section id="specs" className={styles.specs} aria-labelledby="specs-title">
          <h2 id="specs-title">What your PC needs</h2>
          <p>
            The game has four graphics settings. Find the parts closest to yours, at a screen size of 1920 × 1080. You can change
            the setting in the game under Settings, Graphics.
          </p>
          {/* The roles keep it a table for screen readers, because on a phone the style turns the rows into blocks. */}
          <table role="table">
            <thead role="rowgroup">
              <tr role="row">
                {["Setting", "Processor", "Graphics card", "Speed"].map((head) => (
                  <th key={head} role="columnheader" scope="col">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {specs.map((spec) => (
                <tr key={spec.preset} role="row">
                  <th role="rowheader" scope="row">
                    <span className={styles.preset}>{spec.preset}</span> {spec.note}
                    <span className={styles.looks}>{spec.looks}</span>
                  </th>
                  <td role="cell" data-head="Processor">
                    {spec.processor}
                  </td>
                  <td role="cell" data-head="Graphics card">
                    {spec.graphics}
                  </td>
                  <td role="cell" data-head="Speed">
                    {spec.speed}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className={styles.under}>
            <div>
              <h3>For every setting</h3>
              <dl>
                {always.map(([what, need]) => (
                  <div key={what}>
                    <dt>{what}</dt>
                    <dd>{need}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h3>How sure is this?</h3>
              <p>
                The game was measured on {tested.pc}. In the busy port of Cebu it ran at {tested.speeds}. The other parts are
                estimates. If the game runs differently on your PC, <Link href="/report">tell me</Link>.
              </p>
              <p>
                Press F9 in the game to see your fps. A lower setting helps most when the graphics card is slow, and less when the
                processor is slow.
              </p>
            </div>
          </div>
        </section>

        <div className={styles.more}>
          <p>There is no version for iPhone, iPad or Mac.</p>
          <p>
            <Link href="/versions">See what is new in version {latest.version}</Link>
          </p>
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
