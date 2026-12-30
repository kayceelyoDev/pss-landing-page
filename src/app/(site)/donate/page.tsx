import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { ReceiptForm } from "@/components/receipt-form";
import { SafePicture } from "@/components/safe-picture";
import { SceneFilm } from "@/components/scene-film";
import { SiteHeader } from "@/components/site-header";
import mooring from "@/images/mooring.jpg";
import { ways, type Donations } from "@/lib/parse-donations";
import { openDonations } from "@/lib/site-settings";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Donate",
  description: "Help the development of Philippines Ship Simulator with a donation of any size. The game stays free.",
};

export default async function DonatePage() {
  const donations = await openDonations();

  return (
    <>
      <div className={styles.top}>
        <Image src={mooring} alt="" fill preload quality={85} sizes="100vw" placeholder="blur" className={styles.picture} />
        <SceneFilm name="mooring" className={styles.picture} />
        <SiteHeader />
        <div className={`wrap ${styles.topWords}`}>
          <h1>Give the crew a hand</h1>
          <p>Donate to help the development of the game.</p>
        </div>
      </div>

      <main id="main" className={`wrap ${styles.main}`}>
        {donations ? (
          <>
            <Giving donations={donations} />
            <section id="receipt" className={styles.receipt}>
              <div>
                <h2>Did you donate? Send me the receipt</h2>
                <p>You do not have to. With it I know who helped, and with your email address I can write back and thank you.</p>
                <p>I never ask for your MPIN, a password or a one-time code. Do not give them to anyone, also not to me.</p>
              </div>
              <ReceiptForm />
            </section>
          </>
        ) : (
          <div className={styles.closed}>
            <p>Donations are not open yet. You can already help by telling me what goes wrong in the game.</p>
            <Link href="/report" className="button-link">
              Report a bug
            </Link>
            <Link href="/download" className="text-link">
              Go to the download page
            </Link>
          </div>
        )}
      </main>
    </>
  );
}

function Giving({ donations: { words, codes } }: { donations: Donations }) {
  const names = codes.map(({ way }) => ways[way]).join(" or ");
  return (
    <div className={styles.giving}>
      <div className={styles.words}>
        {words.split(/\n\s*\n/).map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}

        <h2>How to give</h2>
        <h3>From your phone</h3>
        <ol>
          <li>Press Save picture under the code.</li>
          <li>Open {names} and choose to scan a QR code.</li>
          <li>Pick the saved picture from your gallery.</li>
        </ol>
        <h3>From a computer</h3>
        <p>Open {names} on your phone and scan the code on this page.</p>
        {codes.some(({ holder }) => holder) && <p className={styles.check}>Before you send, check that the app shows the same name as this page.</p>}
      </div>

      <ul className={styles.codes}>
        {codes.map(({ way, holder, mark }) => (
          <li key={way}>
            <h2>{ways[way]}</h2>
            {/* A resized QR code can become hard to scan, so it is shown just as it was saved. */}
            <SafePicture
              src={`/api/donate/${way}?v=${mark}`}
              alt={`QR code for ${ways[way]}`}
              failed="This QR code did not load. Check your internet connection."
            />
            {holder && <p>{holder}</p>}
            <a href={`/api/donate/${way}?v=${mark}`} download={`pss-${way}-qr.jpg`} className="button-link">
              Save picture
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
