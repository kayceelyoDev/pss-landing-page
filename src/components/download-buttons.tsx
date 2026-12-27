import Link from "next/link";
import type { Release } from "@/lib/parse-release";
import { formatBytes } from "@/lib/parse-release";
import { platforms, type Platform } from "@/lib/parse-report";
import { DownloadIcon, PhoneIcon, WindowsIcon } from "./icons";
import styles from "./download-buttons.module.css";

const order: Platform[] = ["windows", "android"];

/** The two files of the newest version. Pressing one also opens the download window, see download-window.tsx. */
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
  const { version } = release;
  const file = release[platform];
  const words = (
    <>
      {platform === "windows" ? <WindowsIcon /> : <PhoneIcon />}
      <span className={styles.words}>
        <strong>{file ? `Download for ${platforms[platform]}` : platforms[platform]}</strong>
        <span>{file ? formatBytes(file.bytes) : platform === "android" ? "Comes after the PC version" : `Version ${version}, coming soon`}</span>
      </span>
    </>
  );
  const shared = { className: styles.button, "data-platform": platform, "data-download": `${platform} ${version}` };

  if (!file) {
    return (
      <button type="button" {...shared}>
        {words}
      </button>
    );
  }
  return (
    <a
      {...shared}
      href={file.url}
      data-size={formatBytes(file.bytes)}
      aria-label={`Download version ${version} for ${platforms[platform]}, ${formatBytes(file.bytes)}`}
    >
      {words}
    </a>
  );
}

/** Stands beside every place where a file can be downloaded, so nobody downloads without a way to read the terms. */
export function TermsNotice() {
  return (
    <p className={styles.terms}>
      By downloading, you agree to the <Link href="/terms">terms and conditions</Link>.
    </p>
  );
}

/** Goes to the download page. "glass" sits on a picture, "solid" on a light page. */
export function DownloadLink({ release, look }: { release: Release; look: "glass" | "solid" }) {
  const ready = [release.windows && "Windows", release.android && "Android"].filter(Boolean).join(" and ");
  return (
    <div className={`${styles.group} ${look === "glass" ? `glass ${styles.onGlass}` : ""}`}>
      <Link href="/download" className={styles.button}>
        <DownloadIcon />
        <span className={styles.words}>
          <strong>Download the game</strong>
          <span>
            Version {release.version}
            {ready ? ` for ${ready}` : ", coming soon"}
          </span>
        </span>
      </Link>
    </div>
  );
}
