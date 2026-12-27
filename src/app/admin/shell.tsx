import type { ReactNode } from "react";
import styles from "./admin.module.css";
import { LiveUpdate } from "./live-update";
import { MyBrowser } from "./my-browser";
import type { Opened } from "./open-admin";
import { SideBar } from "./side-bar";

type Props = { title: string; badges: Opened; /** Buttons beside the title */ actions?: ReactNode; children: ReactNode };

/** The frame around every admin page. */
export function Shell({ title, badges, actions, children }: Props) {
  return (
    <div className={styles.frame}>
      <SideBar badges={badges} />
      <main id="main" className={styles.main}>
        <header className={styles.title}>
          <h1>{title}</h1>
          <LiveUpdate mark={badges.mark} />
          {actions}
        </header>
        {children}
      </main>
      <MyBrowser />
    </div>
  );
}
