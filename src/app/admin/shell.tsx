import type { ReactNode } from "react";
import styles from "./admin.module.css";
import { MyBrowser } from "./my-browser";
import type { Badges } from "./open-admin";
import { SideBar } from "./side-bar";

type Props = { title: string; badges: Badges; /** Buttons beside the title */ actions?: ReactNode; children: ReactNode };

/** The frame around every admin page. */
export function Shell({ title, badges, actions, children }: Props) {
  return (
    <div className={styles.frame}>
      <SideBar badges={badges} />
      <main id="main" className={styles.main}>
        <header className={styles.title}>
          <h1>{title}</h1>
          {actions}
        </header>
        {children}
      </main>
      <MyBrowser />
    </div>
  );
}
