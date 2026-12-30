"use client";

import Image from "next/image";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import { androidComes } from "@/content/android";
import { install } from "@/content/install";
import bridge from "@/images/bridge.jpg";
import { platforms } from "@/lib/parse-report";
import { parseFileName, type GameFileName } from "@/lib/parse-visit";
import styles from "./download-window.module.css";

/** Without a url the file does not exist yet. */
type Pressed = GameFileName & { url?: string; size?: string };

/**
 * Opens when any download button is pressed. The file downloads only after the player ticks the box about the terms.
 * Then it tells what to do with the file.
 */
export function DownloadWindow({ donate }: { /** Donations are open */ donate: boolean }) {
  const [pressed, setPressed] = useState<Pressed | null>(null);
  const [agreed, setAgreed] = useState(false);
  /** Pressed Download without the tick */
  const [missing, setMissing] = useState(false);
  const [started, setStarted] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const button = event.target instanceof Element && event.target.closest<HTMLElement>("button[data-download]");
      const file = button && parseFileName(button.dataset.download);
      if (!file) return;
      setAgreed(false);
      setMissing(false);
      setStarted(false);
      setPressed({ ...file, url: button.dataset.url, size: button.dataset.size });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (pressed && !dialog.current?.open) dialog.current?.showModal();
  }, [pressed]);

  useEffect(() => {
    if (started) title.current?.focus();
  }, [started]);

  if (!pressed) return null;
  const { platform, version, url, size } = pressed;
  const name = platforms[platform];
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className={styles.window}
      aria-labelledby="download-title"
      // The browser tells this a moment late. By then another button may have opened the window again.
      onClose={() => dialog.current?.open || setPressed(null)}
      // The window has no empty edge of its own, so a press on the dialog itself is a press beside it.
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className={styles.inside}>
        <Image src={bridge} alt="" sizes="560px" className={styles.picture} />
        <div className={styles.words}>
          {url && !started ? (
            <>
              <h2 id="download-title">Before you download</h2>
              <p>
                Version {version} for {name}, {size}. Please read the{" "}
                <a href="/terms" target="_blank">
                  terms and conditions
                </a>{" "}
                first. They open in a new tab.
              </p>
              <label className={styles.agree}>
                <input
                  ref={box}
                  type="checkbox"
                  checked={agreed}
                  aria-invalid={missing || undefined}
                  aria-describedby={missing ? "agree-missing" : undefined}
                  onChange={(event) => {
                    setAgreed(event.target.checked);
                    setMissing(false);
                  }}
                />
                <span>
                  I have read the terms and conditions, and I agree to them. If I am under 18, my parent or guardian has agreed to
                  them for me.
                </span>
              </label>
              {missing && (
                <p id="agree-missing" role="alert" className={styles.missing}>
                  Tick the box first. Without it, nothing downloads.
                </p>
              )}
              {agreed ? (
                // Counted as a download click, see visit-counter.tsx.
                <a href={url} data-download={`${platform} ${version}`} className="button-link" onClick={() => setStarted(true)}>
                  Download
                </a>
              ) : (
                <button
                  type="button"
                  className={`button-link ${styles.waiting}`}
                  onClick={() => {
                    setMissing(true);
                    box.current?.focus();
                  }}
                >
                  Download
                </button>
              )}
            </>
          ) : url ? (
            <>
              <h2 id="download-title" ref={title} tabIndex={-1}>
                Your download has started
              </h2>
              <p>
                Version {version} for {name}, {size}. If nothing happens, <a href={url}>start it again</a>.
              </p>
              <h3>When it is finished</h3>
              <ol>
                {install[platform].steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <h2 id="download-title">The {name} version is coming {platform === "android" ? androidComes() : "soon"}</h2>
              <p>
                There is no file for {name} yet. You can already{" "}
                <Link href="/versions" onClick={close}>
                  read what is new in version {version}
                </Link>
                .
              </p>
            </>
          )}
          {donate && (started || !url) && (
            <p className={styles.donate}>
              The game is free. If you want to help,{" "}
              <Link href="/donate" onClick={close}>
                you can donate
              </Link>
              .
            </p>
          )}
          <button type="button" className={url && !started ? styles.cancel : "button-link"} onClick={close}>
            {url && !started ? "Cancel" : "Close"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
