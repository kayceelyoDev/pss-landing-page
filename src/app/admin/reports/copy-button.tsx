"use client";

import { useState } from "react";
import styles from "../admin.module.css";
import type { Result } from "../attempt";
import { Message } from "../messages";

export function CopyButton({ text }: { text: string }) {
  const [result, setResult] = useState<Result | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ done: true, message: "Copied" });
    } catch {
      setResult({ done: false, message: "This browser did not allow copying. Select the text and copy it by hand." });
    }
  }

  return (
    <div className={styles.buttons}>
      <button type="button" className={styles.quiet} onClick={copy}>
        Copy as text
      </button>
      <Message result={result} />
    </div>
  );
}
