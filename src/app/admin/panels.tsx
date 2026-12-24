import type { ReactNode } from "react";
import styles from "./panels.module.css";

export function format(value: number): string {
  return value.toLocaleString("en");
}

export function Figure({ label, value, large, children }: { label: string; value: number; large?: boolean; children: ReactNode }) {
  return (
    <div className={large ? styles.large : undefined}>
      <h2>{label}</h2>
      <p className={styles.value}>{format(value)}</p>
      <p className={styles.small}>{children}</p>
    </div>
  );
}

export function Panel({ title, link, children }: { title: string; /** Shown beside the title */ link?: ReactNode; children: ReactNode }) {
  return (
    <section className={styles.panel}>
      <div className={styles.head}>
        <h2>{title}</h2>
        {link}
      </div>
      {children}
    </section>
  );
}
