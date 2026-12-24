import { openDonations } from "@/lib/site-settings";
import { HeaderBar } from "./header-bar";

export async function SiteHeader() {
  return <HeaderBar donate={(await openDonations()) !== null} />;
}
