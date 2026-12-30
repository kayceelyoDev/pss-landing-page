"use client";

import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logOut } from "./actions";
import { ActionButton, LinkBusy } from "./busy";
import styles from "./admin.module.css";
import type { Badges } from "./open-admin";

const pages: { href: string; label: string; badge?: keyof Badges; badgeText?: string; icon: string }[] = [
  { href: "/admin", label: "Overview", icon: "M3 3h6v8H3zM11 3h6v5h-6zM11 10.5h6V17h-6zM3 13.5h6V17H3z" },
  {
    href: "/admin/reports",
    label: "Bug reports",
    badge: "reports",
    badgeText: "new",
    icon: "M6.5 7.5h7V12a3.5 3.5 0 0 1-7 0zM7.5 7.5a2.5 2.5 0 0 1 5 0M10 7.5v8M6.5 9.5 3.5 8M6.5 12H3M7 14l-2.5 2.5M13.5 9.5l3-1.5M13.5 12H17M13 14l2.5 2.5M7.8 5.3 6.5 3.5M12.2 5.3l1.3-1.8",
  },
  {
    href: "/admin/receipts",
    label: "Donations",
    badge: "receipts",
    badgeText: "new",
    icon: "M4.5 2.5h11v15l-2.2-1.6-1.8 1.6-1.5-1.6-1.5 1.6-1.8-1.6-2.2 1.6zM7.5 6.5h5M7.5 10h5",
  },
  { href: "/admin/numbers", label: "Numbers", icon: "M3 17h14M5 14V9M10 14V4M15 14v-7" },
  { href: "/admin/versions", label: "Versions", icon: "M10 2.5 17 6v8l-7 3.5L3 14V6zM3 6l7 3.5L17 6M10 9.5v8" },
  {
    href: "/admin/notifications",
    label: "Notifications",
    badge: "notifications",
    badgeText: "unread",
    icon: "M4.5 14V9a5.5 5.5 0 0 1 11 0v5l1.5 1H3zM8 17.5h4",
  },
  { href: "/admin/settings", label: "Settings", icon: "M3 5.5h7M14 5.5h3M3 14.5h3M10 14.5h7M12 3.5v4M8 12.5v4" },
];

export function SideBar({ badges }: { badges: Badges }) {
  const here = usePathname();
  const [open, setOpen] = useState(false);
  const waiting = badges.reports + badges.receipts + badges.notifications;

  return (
    <div className={styles.side} data-open={open} onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <div className={styles.brand}>
        <Link href="/admin">PSS Admin</Link>
        <button type="button" className={styles.menuButton} aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
          {waiting > 0 && !open && (
            <span className={styles.badge}>
              {waiting > 99 ? "99+" : waiting}
              <span className={styles.unseen}> new or unread</span>
            </span>
          )}
        </button>
      </div>
      <div id="admin-menu" className={styles.menu}>
        <nav aria-label="Admin">
          {pages.map(({ href, label, badge, badgeText, icon }) => (
            <Link key={href} href={href} aria-current={here === href ? "page" : undefined} onClick={() => setOpen(false)}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={icon} />
              </svg>
              {label}
              {badge && badges[badge] > 0 && (
                <span className={styles.badge}>
                  {badges[badge] > 99 ? "99+" : badges[badge]}
                  <span className={styles.unseen}> {badgeText}</span>
                </span>
              )}
              <LinkBusy />
            </Link>
          ))}
        </nav>
        <div className={styles.leave}>
          <Link href="/">View website</Link>
          <ActionButton action={leave}>Log out</ActionButton>
        </div>
      </div>
    </div>
  );
}

async function leave() {
  const result = await logOut();
  // Loads everything again, so no private page stays in this browser's memory.
  if (result.done) window.location.assign("/admin/login?out");
  return result;
}
