import { formatDate } from "@/lib/parse-release";

/** The day the Android version is planned for, in the Philippines. The website switches by itself when the APK is on GitHub. */
const PLANNED = "2026-12-29";

/** "on 29 December 2026", and "soon" when that day went by without an Android version. */
export function androidComes(): string {
  return Date.now() < Date.parse(`${PLANNED}T23:59:59+08:00`) ? `on ${formatDate(PLANNED)}` : "soon";
}
