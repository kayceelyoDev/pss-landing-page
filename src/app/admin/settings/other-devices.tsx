"use client";

import { useState, useTransition } from "react";
import { logOutOthers } from "../actions";
import styles from "../admin.module.css";
import { attempt, type Result } from "../attempt";
import { Message } from "../messages";

export function OtherDevices() {
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className={styles.buttons}>
      <button
        type="button"
        className={styles.quiet}
        disabled={pending}
        onClick={() => {
          setResult(null);
          start(async () => setResult(await attempt(logOutOthers)));
        }}
      >
        {pending ? "Logging out…" : "Log out all other browsers"}
      </button>
      <Message result={result} />
    </div>
  );
}
