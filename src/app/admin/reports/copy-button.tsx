"use client";

import { useState } from "react";
import styles from "../admin.module.css";

export function CopyButton({ text }: { text: string }) {
  const [message, setMessage] = useState("");
  return (
    <div className={styles.buttons}>
      <button
        type="button"
        className={styles.quiet}
        onClick={() =>
          navigator.clipboard.writeText(text).then(
            () => setMessage("Copied"),
            () => setMessage("This browser did not allow copying"),
          )
        }
      >
        Copy as text
      </button>
      <span role="status">{message}</span>
    </div>
  );
}
