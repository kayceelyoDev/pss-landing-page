import type { GameFile, Release } from "@/lib/parse-release";
import { formatBytes } from "@/lib/parse-release";
import { PhoneIcon, WindowsIcon } from "./icons";
import styles from "./download-buttons.module.css";

type Props = {
  release: Release;
  /** "glass" sits on a picture, "solid" on a light page */
  look: "glass" | "solid";
  /** The short form says only the platform; use it where the page already says "download". */
  short?: boolean;
};

export function DownloadButtons({ release, look, short = false }: Props) {
  return (
    <div className={`${styles.group} ${look === "glass" ? `glass ${styles.onGlass}` : ""}`}>
      <DownloadButton platform="Windows" file={release.windows} version={release.version} short={short} />
      <DownloadButton platform="Android" file={release.android} version={release.version} short={short} />
    </div>
  );
}

function DownloadButton(props: { platform: "Windows" | "Android"; file: GameFile | null; version: string; short: boolean }) {
  const { platform, file, version, short } = props;
  const icon = platform === "Windows" ? <WindowsIcon /> : <PhoneIcon />;

  if (!file) {
    return (
      <p className={`${styles.button} ${styles.missing}`}>
        {icon}
        <span className={styles.words}>
          <strong>{platform}</strong>
          <span>Version {version}, coming soon</span>
        </span>
      </p>
    );
  }

  return (
    <a
      className={styles.button}
      href={file.url}
      data-download={`${platform.toLowerCase()} ${version}`}
      aria-label={`Download version ${version} for ${platform}, ${formatBytes(file.bytes)}`}
    >
      {icon}
      <span className={styles.words}>
        <strong>{short ? platform : `Download for ${platform}`}</strong>
        <span>{short ? `Version ${version}, ${formatBytes(file.bytes)}` : formatBytes(file.bytes)}</span>
      </span>
    </a>
  );
}
