import type { ReactNode } from "react";
import { DownloadWindow } from "@/components/download-window";
import { SiteFooter } from "@/components/site-footer";
import { SiteNotice } from "@/components/site-notice";
import { VisitCounter } from "@/components/visit-counter";
import { openDonations } from "@/lib/site-settings";

/** In seconds. A page made while the database did not answer gets another chance after this. */
export const revalidate = 300;

/** Runs before the page is drawn, so an Android phone sees its own download first without a jump. */
const MARK_DEVICE = 'if(/android/i.test(navigator.userAgent))document.documentElement.dataset.device="android"';

/** The pages for players. The admin page has no footer. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: MARK_DEVICE }} />
      <SiteNotice />
      {children}
      <SiteFooter />
      <DownloadWindow donate={(await openDonations()) !== null} />
      <VisitCounter />
    </>
  );
}
