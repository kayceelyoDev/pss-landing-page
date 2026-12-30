import Link from "@/components/link";
import type { Release } from "@/lib/parse-release";
import { formatBytes, versionWords } from "@/lib/parse-release";
import { androidComes } from "@/content/android";
import { platforms, type Platform } from "@/lib/parse-report";
import { DownloadIcon, PhoneIcon, WindowsIcon } from "./icons";
import styles from "./download-buttons.module.css";

const order: Platform[] = ["windows", "android"];

/** The two files of the newest version. Pressing one opens the download window, where the file waits for a yes to the terms. */
export function DownloadButtons({ release }: { release: Release }) {
  return (
    <div className={`glass ${styles.group} ${styles.onGlass}`}>
      {order.map((platform) => (
        <DownloadButton key={platform} platform={platform} release={release} />
      ))}
    </div>
  );
}

/** The files of an older version. A file it never had is left out. */
export function OlderDownloads({ release }: { release: Release }) {
  const there = order.filter((platform) => release[platform]);
  if (there.length === 0) return null;
  return (
    <div className={styles.group}>
      {there.map((platform) => (
        <DownloadButton key={platform} platform={platform} release={release} />
      ))}
    </div>
  );
}

function DownloadButton({ platform, release }: { platform: Platform; release: Release }) {
  const file = release[platform];
  const version = file?.version ?? release.version;
  const words = (
    <>
      {platform === "windows" ? <WindowsIcon /> : <PhoneIcon />}
      <span className={styles.words}>
        <strong>{file ? `Download for ${platforms[platform]}` : platforms[platform]}</strong>
        <span>{file ? `Version ${version}, ${formatBytes(file.bytes)}` : platform === "android" ? `Coming ${androidComes()}` : `Version ${version}, coming soon`}</span>
      </span>
    </>
  );

  return (
    // Not a link to the file, or a player could save it without agreeing to the terms.
    <button
      type="button"
      className={styles.button}
      data-platform={platform}
      data-download={`${platform} ${version}`}
      data-url={file?.url}
      data-size={file ? formatBytes(file.bytes) : undefined}
      aria-label={file ? `Download version ${version} for ${platforms[platform]}, ${formatBytes(file.bytes)}` : undefined}
    >
      {words}
    </button>
  );
}

/** Stands beside every place with download buttons. The download window asks for the yes. */
export function TermsNotice() {
  return (
    <p className={styles.terms}>
      To download, you must agree to the <Link href="/terms">terms and conditions</Link>.
      <noscript> Downloads need JavaScript. Turn it on in your browser, then load the page again.</noscript>
    </p>
  );
}

/** Goes to the download page. "glass" sits on a picture, "solid" on a light page. */
export function DownloadLink({ release, look }: { release: Release; look: "glass" | "solid" }) {
  const ready = [release.windows && "Windows", release.android && "Android"].filter(Boolean).join(" and ");
  const words = versionWords(release);
  return (
    <div className={`${styles.group} ${look === "glass" ? `glass ${styles.onGlass}` : ""}`}>
      <Link href="/download" className={styles.button}>
        <DownloadIcon />
        <span className={styles.words}>
          <strong>Download the game</strong>
          <span>
            {words}
            {!ready ? ", coming soon" : words.startsWith("Version") && ` for ${ready}`}
          </span>
        </span>
      </Link>
    </div>
  );
}
