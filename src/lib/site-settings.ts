import { unstable_cache } from "next/cache";
import { databaseReady } from "./database";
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
