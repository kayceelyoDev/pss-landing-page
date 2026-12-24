import { unstable_cache } from "next/cache";
import { cache } from "react";
import { databaseReady } from "./database";
import { readDonations } from "./donations";
import type { Donations } from "./parse-donations";
import { readSettings, STANDARD, type Settings } from "./settings";

/** Saving the settings clears this, so the website does not have to ask the database for every visitor. */
export const SETTINGS_TAG = "settings";

const remembered = unstable_cache(readSettings, ["settings"], { tags: [SETTINGS_TAG] });

/** The settings for the public website. It goes on with the standard ones when the database does not answer. */
export async function siteSettings(): Promise<Settings> {
  if (!databaseReady()) return STANDARD;
  try {
    // Remembered settings can be older than a setting that was added later.
    return { ...STANDARD, ...(await remembered()) };
  } catch {
    return STANDARD;
  }
}

const rememberedDonations = unstable_cache(readDonations, ["donations"], { tags: [SETTINGS_TAG] });

/** What the donation page shows, or null while donations are off, have no QR code yet, or cannot be read. */
export const openDonations = cache(async (): Promise<Donations | null> => {
  if (!databaseReady()) return null;
  try {
    const donations = await rememberedDonations();
    return donations.on && donations.codes.length > 0 ? donations : null;
  } catch {
    return null;
  }
});
