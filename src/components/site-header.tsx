import { openDonations } from "@/lib/site-settings";
import { HeaderBar } from "./header-bar";

export async function SiteHeader({ plain }: { /** For a page without a picture behind the bar */ plain?: boolean }) {
  return <HeaderBar donate={(await openDonations()) !== null} plain={plain} />;
}
