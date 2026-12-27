import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { openDonations } from "@/lib/site-settings";

/** In seconds */
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/download", "/versions", "/report", "/terms"];
  if (await openDonations()) pages.push("/donate");
  return pages.map((page) => ({ url: siteUrl + page }));
}
