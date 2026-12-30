import type { Metadata } from "next";
import Link from "@/components/link";
import { isKind, kinds, listNotifications, type Notification } from "@/lib/notifications";
import { formatMoment } from "@/lib/parse-report";
import { toNumber } from "@/lib/report-address";
import { markAllRead, markNotification, openNotification } from "../actions";
import styles from "../admin.module.css";
import { ActionButton, LinkBusy } from "../busy";
import { openAdmin } from "../open-admin";
import { Shell } from "../shell";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage({ searchParams }: PageProps<"/admin/notifications">) {
  const { show, page: sent } = await searchParams;
  const page = toNumber(typeof sent === "string" ? sent : undefined) ?? 1;
  const chosen = show === "unread" || isKind(show) ? show : "all";
  const address = (to: number) => `/admin/notifications?show=${chosen}&page=${to}`;
  const badges = await openAdmin(address(page));
  const { notifications, more } = await listNotifications({ unread: chosen === "unread", kind: isKind(chosen) ? chosen : undefined }, page);

  return (
    <Shell
      title="Notifications"
      badges={badges}
      actions={
        badges.notifications > 0 && (
          <ActionButton action={markAllRead} tellDone className={styles.quiet}>
            Mark all as read
          </ActionButton>
        )
      }
    >
      <nav className={styles.tabs} aria-label="Show">
        {[["all", "All"], ["unread", "Unread"], ...Object.entries(kinds)].map(([value, label]) => (
          <Link key={value} href={`/admin/notifications?show=${value}`} aria-current={chosen === value ? "page" : undefined}>
            {label} {value === "unread" && <span>{badges.notifications}</span>}
            <LinkBusy />
          </Link>
        ))}
      </nav>

      {notifications.length === 0 ? (
        <p className={styles.empty}>
          {chosen === "unread" ? "You have read everything." : "Nothing here yet. New bug reports, donation receipts, players, versions and logins show up on this page."}
        </p>
      ) : (
        <ul className={styles.news}>
          {notifications.map((item) => (
            <Item key={item.id} item={item} />
          ))}
        </ul>
      )}

      {(page > 1 || more) && (
        <nav className={styles.pages} aria-label="Pages">
          {page > 1 && <Link href={address(page - 1)}>Newer<LinkBusy /></Link>}
          {more && <Link href={address(page + 1)}>Older<LinkBusy /></Link>}
        </nav>
      )}
      <p className={styles.hint}>
        You choose what is told here in the <Link href="/admin/settings">settings</Link>.
      </p>
    </Shell>
  );
}

function Item({ item }: { item: Notification }) {
  return (
    <li data-unread={!item.read || undefined}>
      <div>
        <ActionButton action={openNotification.bind(null, item.id)}>
          {!item.read && <span className={styles.unseen}>Unread: </span>}
          {item.title}
        </ActionButton>
        {item.body && <p>{item.body}</p>}
        <p>{formatMoment(item.createdAt)}</p>
      </div>
      <ActionButton action={markNotification.bind(null, item.id, !item.read)} className={styles.plain}>
        {item.read ? "Mark as unread" : "Mark as read"}
        <span className={styles.unseen}>: {item.title}</span>
      </ActionButton>
    </li>
  );
}
