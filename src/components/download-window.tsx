"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { install } from "@/content/install";
import bridge from "@/images/bridge.jpg";
import { platforms } from "@/lib/parse-report";
import { parseFileName, type GameFileName } from "@/lib/parse-visit";
import styles from "./download-window.module.css";

/** Without a url the file does not exist yet. */
type Pressed = GameFileName & { url?: string; size?: string };

/** Opens when any download button is pressed, and tells what to do with the file. The browser downloads it meanwhile. */
export function DownloadWindow({ donate }: { /** Donations are open */ donate: boolean }) {
  const [pressed, setPressed] = useState<Pressed | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const button = event.target instanceof Element && event.target.closest<HTMLElement>("[data-download]");
      const file = button && parseFileName(button.dataset.download);
      if (file) setPressed({ ...file, url: button instanceof HTMLAnchorElement ? button.href : undefined, size: button.dataset.size });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (pressed && !dialog.current?.open) dialog.current?.showModal();
  }, [pressed]);

  if (!pressed) return null;
  const { platform, version, url, size } = pressed;
  const name = platforms[platform];
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className={styles.window}
      aria-labelledby="download-title"
      onClose={() => setPressed(null)}
      // The window has no empty edge of its own, so a press on the dialog itself is a press beside it.
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className={styles.inside}>
        <Image src={bridge} alt="" sizes="560px" className={styles.picture} />
        <div className={styles.words}>
          {url ? (
            <>
              <h2 id="download-title">Your download has started</h2>
              <p>
                Version {version} for {name}, {size}. If nothing happens, <a href={url}>start it again</a>.
              </p>
              <h3>When it is finished</h3>
              <ol>
                {install[platform].steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p>
                By downloading, you agree to the{" "}
                <Link href="/terms" onClick={close}>
                  terms and conditions
                </Link>
                .
              </p>
            </>
          ) : (
            <>
              <h2 id="download-title">The {name} version is coming {platform === "android" ? "later" : "soon"}</h2>
              <p>
                {platform === "android" ? "The PC version comes first." : `There is no file for ${name} yet.`} You can already{" "}
                <Link href="/versions" onClick={close}>
                  read what is new in version {version}
                </Link>
                .
              </p>
            </>
          )}
          {donate && (
            <p className={styles.donate}>
              The game is free. If you want to help,{" "}
              <Link href="/donate" onClick={close}>
                you can donate
              </Link>
              .
            </p>
          )}
          <button type="button" className="button-link" onClick={close}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}
