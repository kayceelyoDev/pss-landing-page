import Link from "@/components/link";
import { openDonations } from "@/lib/site-settings";
import { MotionSwitch } from "./motion-switch";
import styles from "./site-footer.module.css";

export async function SiteFooter() {
  const donate = (await openDonations()) !== null;
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.row}`}>
        <p>
          A free, non-commercial game by kayceelyodev. Ships and company names in the game are made up.
          <br />
          This website counts visits without cookies or names. The game only tells it that it was opened, its version, and
          Windows or Android. You can turn that off in the game&apos;s settings.
          <br />
          <Link href="/terms">Terms and conditions</Link>, <Link href="/terms#privacy">privacy</Link>,{" "}
          <Link href="/report">report a bug</Link>
          {donate && (
            <>
              {" or "}
              <Link href="/donate">donate</Link>
            </>
          )}
        </p>
        <MotionSwitch />
        <p>
          Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors. Not for
          navigation.
          <br />
          Ship sounds and radio voices made with <a href="https://elevenlabs.io">elevenlabs.io</a>.
        </p>
      </div>
    </footer>
  );
}
