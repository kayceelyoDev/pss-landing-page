import type { Metadata } from "next";
import Link from "@/components/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import styles from "./message.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader plain />
      <main id="main" className={`wrap ${styles.message}`}>
        <h1>This page does not exist</h1>
        <p>The address may be old or mistyped. Maybe you were looking for one of these:</p>
        <div className={styles.links}>
          <Link href="/">Home</Link>
          <Link href="/download">Download the game</Link>
          <Link href="/versions">Versions</Link>
          <Link href="/report">Report a bug</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
