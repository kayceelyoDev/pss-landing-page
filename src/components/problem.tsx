"use client";

import { useTransition, type ReactNode } from "react";
import styles from "@/app/message.module.css";

type Props = { title: string; /** Loads the page again */ retry: () => void; children: ReactNode; /** Other places to go */ links?: ReactNode };

/** What an error page shows. */
export function Problem({ title, retry, children, links }: Props) {
  const [pending, start] = useTransition();
  return (
    <main id="main" className={`wrap ${styles.message}`}>
      <h1>{title}</h1>
      {children}
      <button type="button" className="button-link" disabled={pending} onClick={() => start(retry)}>
        {pending ? "Trying…" : "Try again"}
      </button>
      {links && <div className={styles.links}>{links}</div>}
    </main>
  );
}
