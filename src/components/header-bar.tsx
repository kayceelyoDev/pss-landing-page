"use client";

import Image from "next/image";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import emblem from "@/images/emblem.png";
import styles from "./site-header.module.css";

const links = [
  { href: "/#ships", label: "Ships" },
  { href: "/#film", label: "Film" },
  { href: "/versions", label: "Versions" },
  { href: "/#faq", label: "FAQ" },
  { href: "/report", label: "Report a bug" },
];

type Props = { /** Donations are open */ donate: boolean; /** For a page without a picture behind the bar */ plain?: boolean };

/** The glass bar over the first picture of a page. On phones the links sit behind a Menu button. */
export function HeaderBar({ donate, plain }: Props) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`wrap ${styles.header}`}>
      <div className={`glass ${styles.bar} ${plain ? styles.plain : ""}`}>
        <Link href="/" className={styles.brand}>
          <Image src={emblem} alt="" width={44} height={44} loading="eager" />
          Philippines Ship Simulator
        </Link>
        <button
          ref={button}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-menu" aria-label="Main" className={styles.nav} data-open={open} onClick={() => setOpen(false)}>
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          {donate && <Link href="/donate">Donate</Link>}
          <Link href="/download" className={styles.download}>
            Download
          </Link>
        </nav>
      </div>
    </header>
  );
}
