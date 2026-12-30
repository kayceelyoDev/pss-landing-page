import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { DownloadButtons, TermsNotice } from "@/components/download-buttons";
import { SceneFilm } from "@/components/scene-film";
import { SiteHeader } from "@/components/site-header";
import { SpecSection } from "@/components/spec-sheet";
import { androidTrouble, install } from "@/content/install";
import { androidComes } from "@/content/android";
import { phone, pc, testedPc } from "@/content/specs";
import bridge from "@/images/bridge.jpg";
import { formatDate, versionWords } from "@/lib/parse-release";
import { platforms, type Platform } from "@/lib/parse-report";
import { getReleases } from "@/lib/releases";
import { openDonations } from "@/lib/site-settings";
import styles from "./page.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const [{ android }] = await getReleases();
  return {
    title: "Download",
    description: `Download Philippines Ship Simulator for Windows${android ? " and Android" : ""}, free. What it needs, and how to install it.`,
  };
}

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
              Free. {versionWords(latest)}, {formatDate(latest.date)}.{latest.testBuild && " Test build."}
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
              {platform === "android" && !latest.android && <p>The Android version comes {androidComes()}. You can already look if your phone is ready.</p>}
              <h3>What you need</h3>
              <ul>
                {install[platform].needs.map((need) => (
                  <li key={need}>{need}</li>
                ))}
                <li>
                  {platform === "windows" ? (
                    <a href="#specs">What your PC needs for each graphics setting</a>
                  ) : (
                    <a href="#phone-specs">Which phones suit each graphics setting</a>
                  )}
                </li>
              </ul>
              <h3>How to install</h3>
              <ol>
                {install[platform].steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              {platform === "android" && latest.android && (
                <>
                  <h3>{androidTrouble.title}</h3>
                  <p>{androidTrouble.why}</p>
                  <ol>
                    {androidTrouble.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <p>
                    Still not working? <Link href="/report">Tell me</Link> your phone model, its Android version and the size of the
                    file in your Files app. The right size stands on the download button.
                  </p>
                </>
              )}
            </section>
          ))}
        </div>

        <SpecSection
          id="specs"
          title="What your PC needs"
          intro="The game has four graphics settings. Find the parts closest to yours, at a screen size of 1920 × 1080. You can change the setting in the game under Settings, Graphics."
          sheet={pc}
        >
          <p>
            The game was measured on {testedPc.pc}. In the busy port of Cebu it ran at {testedPc.speeds}. The other parts are
            estimates. If the game runs differently on your PC, <Link href="/report">tell me</Link>.
          </p>
          <p>
            Press F9 in the game to see your fps. A lower setting helps most when the graphics card is slow, and less when the
            processor is slow.
          </p>
        </SpecSection>

        <SpecSection
          id="phone-specs"
          title="What your phone or tablet needs"
          intro="The game runs on 32-bit and 64-bit Android. It looks at the chip in your phone or tablet and picks the setting that suits it. Under Settings, Graphics you can choose any other, from Low to Ultra."
          sheet={phone}
        >
          <p>
            The game was measured on one phone, a Galaxy A23 with 6 GB of memory. On Low it ran at about 30 fps in port and 40 at
            sea, and at about 25 on the bridge in a busy port. In port, Medium also ran at about 30, High at 22 and Ultra at 16, with a
            softer picture to keep up. The other phones are estimates from the speed of their chip.
          </p>
          <p>
            For a smoother game, take a phone from the Medium row or better. When a phone gets hot, the game holds itself at 30 fps
            until it has cooled down. <Link href="/report">Tell me</Link> how it runs on yours.
          </p>
        </SpecSection>

        <div className={styles.more}>
          <p>There is no version for iPhone, iPad or Mac.</p>
          <p>
            <Link href="/versions">See what is new in version {latest.version}</Link>
          </p>
          <p>
            Something not working? <Link href="/report">Report a bug</Link>
          </p>
          <p>
            <Link href="/#faq">Questions and answers</Link>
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
