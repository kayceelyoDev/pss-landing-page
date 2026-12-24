"use client";

import styles from "../message.module.css";

export default function AdminError() {
  return (
    <main id="main" className={`wrap ${styles.message}`}>
      <h1>This admin page did not load</h1>
      <p>The database did not answer. Wait a minute, then try again. On your PC, make sure the website is not running twice. Online, check the database in Vercel.</p>
      <button type="button" className={styles.retry} onClick={() => window.location.reload()}>
        Try again
      </button>
    </main>
  );
}
