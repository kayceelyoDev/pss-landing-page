import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteNotice } from "@/components/site-notice";
import { VisitCounter } from "@/components/visit-counter";

/** The pages for players. The admin page has no footer. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteNotice />
      {children}
      <SiteFooter />
      <VisitCounter />
    </>
  );
}
