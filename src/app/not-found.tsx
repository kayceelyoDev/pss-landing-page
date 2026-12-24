import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import styles from "./message.module.css";

export default function NotFound() {
  return (
    <>
      <main id="main" className={`wrap ${styles.message}`}>
        <h1>This page does not exist</h1>
        <p>The address may be old or mistyped.</p>
        <Link href="/" className="text-link">
          Go to the home page
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
