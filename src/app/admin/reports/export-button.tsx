"use client";

import { useState } from "react";
import styles from "../admin.module.css";
import { reason } from "../attempt";
import { BusyLine } from "../busy";
import { tell } from "../messages";

/** Saves the listed reports as a file. A plain link could not say why it failed. */
export function ExportButton({ address }: { address: string }) {
  const [busy, setBusy] = useState(false);

  async function save() {
    if (busy) return;
    setBusy(true);
    try {
      const answer = await fetch(address);
      if (answer.status === 404) {
        tell({ done: false, message: "You are logged out.", loggedOut: true });
      } else if (!answer.ok) {
        tell({ done: false, message: "The file could not be made. Wait a moment, then try again." });
      } else {
        const url = URL.createObjectURL(await answer.blob());
        const link = document.createElement("a");
        link.href = url;
        link.download = "pss-bug-reports.csv";
        link.click();
        // Some browsers still read it for a moment after the click.
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        tell({ done: true, message: "The file is ready. Look in your downloads." });
      }
    } catch (error) {
      tell({ done: false, message: reason(error) });
    }
    setBusy(false);
  }

  return (
    <button type="button" className={`${styles.quiet} ${styles.holdsBusy}`} aria-disabled={busy} onClick={save}>
      Save this list as a file
      <BusyLine on={busy} />
    </button>
  );
}
