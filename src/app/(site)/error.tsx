"use client";

import styles from "../message.module.css";

export default function ErrorPage() {
  return (
    <main id="main" className={`wrap ${styles.message}`}>
      <h1>The versions did not load</h1>
      <p>GitHub, where the game files are kept, did not answer. Wait a minute, then try again.</p>
      <button type="button" className={styles.retry} onClick={() => window.location.reload()}>
        Try again
      </button>
    </main>
  );
}
