import { siteSettings } from "@/lib/site-settings";
import styles from "./site-notice.module.css";

/** One line above every page for players, written on the settings page of the admin. */
export async function SiteNotice() {
  const { noticeOn, notice } = await siteSettings();
  if (!noticeOn || !notice) return null;
  return (
    <aside className={styles.notice} aria-label="Notice">
      <p className="wrap">{notice}</p>
    </aside>
  );
}
