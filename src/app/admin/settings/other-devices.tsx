"use client";

import { useState, useTransition } from "react";
import { logOutOthers, type Result } from "../actions";
import styles from "../admin.module.css";

export function OtherDevices() {
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className={styles.buttons}>
      <button
        type="button"
        className={styles.quiet}
        disabled={pending}
        onClick={() =>
          start(async () => setResult(await logOutOthers().catch(() => ({ done: false, message: "The website did not answer. Try again." }))))
        }
      >
        Log out all other browsers
      </button>
      <p role="status" className={result?.done === false ? styles.bad : undefined}>
        {result?.message}
      </p>
    </div>
  );
}
