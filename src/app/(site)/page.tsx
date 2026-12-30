import Image from "next/image";
import Link from "@/components/link";
import { DownloadLink } from "@/components/download-buttons";
import { FaqList } from "@/components/faq-list";
import { FilmPlayer } from "@/components/film-player";
import { NoteList } from "@/components/release-notes";
import { Passage } from "@/components/passage";
import { SceneFilm } from "@/components/scene-film";
import { SeaScene } from "@/components/sea-scene";
import { ShipList } from "@/components/ship-list";
import { SiteHeader } from "@/components/site-header";
import { Waves } from "@/components/waves";
import { androidComes } from "@/content/android";
import { questions } from "@/content/faq";
import { departure, scenes } from "@/content/scenes";
import { shipsIn } from "@/content/ships";
import sunset from "@/images/sunset.jpg";
import { formatDate, versionWords, type Release } from "@/lib/parse-release";
import { getReleases } from "@/lib/releases";
import { openDonations } from "@/lib/site-settings";
import styles from "./page.module.css";

export default async function HomePage() {
  const [[latest, previous], donations] = await Promise.all([getReleases(), openDonations()]);
  const ready = Boolean(latest.windows || latest.android);
  const ships = shipsIn(latest.version);

  return (
    <>
      <Passage />
      <div className={styles.hero}>
        <div className={styles.heroPicture}>
          <Image
            src={sunset}
            alt="A ferry sailing towards the Cebu-Cordova bridge at sunset"
            fill
            preload
            quality={85}
            sizes="(max-width: 760px) 260vw, 150vw"
            placeholder="blur"
          />
          <SceneFilm name="sunset" />
        </div>
        <SiteHeader />
        <div className={`wrap ${styles.heroWords}`}>
          <div className={styles.pitch}>
            <h1>Leave Cebu at sunset</h1>
            <p>
              Sail a ferry through the night across the Visayas and dock her yourself in the morning. Free for Windows
              {latest.android ? " and Android." : ", with Android to follow."}
            </p>
          </div>
          <DownloadLink release={latest} look="glass" />
        </div>
      </div>

      <main id="main">
        {scenes.map((scene, i) => (
          <SeaScene key={scene.id} scene={scene} before={scenes[i - 1]?.readings ?? departure} />
        ))}
        <Waves />

        <section id="ships" className={`wrap ${styles.section}`}>
          <h2>{ships.length === 7 ? "Seven" : "Ten"} ships to take out</h2>
          <ShipList ships={ships} />
        </section>

        <section id="film" className={`wrap ${styles.section}`} aria-label="Film">
          <FilmPlayer />
        </section>

        <section id="download" className={`wrap ${styles.section} ${styles.download}`}>
          <div>
            <h2>{ready ? `Download ${versionWords(latest).replace(/^V/, "v")}` : `Version ${latest.version} is coming soon`}</h2>
            <p className={styles.facts}>
              {formatDate(latest.date)}.{latest.testBuild && " Test build."} The PC version is made on an RTX&nbsp;3050 laptop
              with 8&nbsp;GB of memory.{" "}
              {latest.android
                ? "The Android version is for 32-bit and 64-bit phones and tablets, and is tested on a Galaxy\u00a0A23 with 6\u00a0GB."
                : `The Android version comes ${androidComes()}.`}
            </p>
            <DownloadLink release={latest} look="solid" />
            <div className={styles.links}>
              <Link href="/download#install" className="text-link">
                How to install
              </Link>
              <Link href="/download#specs" className="text-link">
                What your PC needs
              </Link>
              <Link href="/download#phone-specs" className="text-link">
                What your phone needs
              </Link>
            </div>
          </div>
          <div>
            <Changes release={latest} />
            {previous && <Changes release={previous} />}
            <Link href="/versions" className="text-link">
              See all versions
            </Link>
          </div>
        </section>

        <section id="faq" className={`wrap ${styles.faq}`}>
          <h2>Questions and answers</h2>
          <FaqList questions={questions({ android: Boolean(latest.android), donations: donations !== null })} />
        </section>

        {donations && (
          <section className={styles.donate}>
            <div className="wrap">
              <div>
                <h2>Help build the next port</h2>
                <p>The game is free. If you like it, a donation of any size is much appreciated.</p>
              </div>
              <Link href="/donate" className="button-link on-picture">
                Donate
              </Link>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

function Changes({ release }: { release: Release }) {
  const items = [...release.added, ...release.improved, ...release.fixed].slice(0, 5);
  if (items.length === 0) return null;
  return (
    <div className={styles.changes}>
      <h3>New in {release.version}</h3>
      <NoteList items={items} />
    </div>
  );
}
