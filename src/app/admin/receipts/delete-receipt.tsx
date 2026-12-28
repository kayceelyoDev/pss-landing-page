"use client";

import { useState } from "react";
import { removeReceipt } from "../actions";
import styles from "../admin.module.css";
import { ActionButton } from "../busy";

/** Asks first, because a deleted receipt cannot come back. */
export function DeleteReceipt({ id }: { id: number }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className={styles.quiet} onClick={() => setAsking(true)}>
        Delete…
      </button>
    );
  }
  return (
    <>
      <span>Delete for good?</span>
      <ActionButton action={removeReceipt.bind(null, id)} className={styles.danger} tellDone>
        Delete
      </ActionButton>
      <button type="button" className={styles.quiet} autoFocus onClick={() => setAsking(false)}>
        Keep
      </button>
    </>
  );
}
