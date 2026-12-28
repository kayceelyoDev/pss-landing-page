import type { Platform } from "@/lib/parse-report";

/** What each version of the game needs, and how to install it. The download page and the download window use the same steps. */
export const install: Record<Platform, { needs: string[]; steps: string[] }> = {
  windows: {
    needs: ["64-bit Windows 10 or 11", "8 GB of memory"],
    steps: [
      "Unzip the file into any folder.",
      "Open PSS.exe.",
      "If Windows warns about an unknown app, choose More info, then Run anyway.",
    ],
  },
  android: {
    needs: ["Android 7 or newer, 64-bit", "6 GB of memory", "2 GB of free space while you install"],
    steps: [
      "Open the downloaded APK file on your phone.",
      "Allow your browser to install apps when Android asks.",
      "If Google Play Protect warns about an unknown app, choose More details, then Install anyway.",
      "Small updates come by themselves. For a big one, install the new APK over the old one. Do not remove the old one first, or your saved games are gone.",
    ],
  },
};
