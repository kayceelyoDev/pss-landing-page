import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { VisitCounter } from "@/components/visit-counter";

/** The pages for players. The admin page has no footer. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SiteFooter />
      <VisitCounter />
    </>
  );
}
