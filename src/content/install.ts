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
    needs: ["A phone or tablet with Android 7 or newer, 32-bit or 64-bit", "4 GB of memory or more. It is tested with 6 GB", "3 GB of free space while you install"],
    steps: [
      "Open the downloaded APK file on your phone or tablet. The same file is for 32-bit and 64-bit.",
      "Allow your browser to install apps when Android asks.",
      "If Google Play Protect warns about an unknown app, choose More details, then Install anyway.",
      "Small updates come by themselves. For a big one, install the new APK over the old one. Do not remove the old one first, or your saved games are gone.",
    ],
  },
};

/** Shown on the download page under the Android steps: Android says this when the downloaded file is not complete. */
export const androidTrouble = {
  title: "“App not installed” or “package appears to be invalid”?",
  why: "This usually means that the download stopped too early or the file was damaged on the way.",
  steps: [
    "Delete the APK file you downloaded.",
    "Open this page in Chrome, not inside TikTok, Facebook or Messenger.",
    "Use a stable Wi-Fi and keep at least 3 GB free.",
    "Download the file again without a pause, and open it only when Chrome says that it is complete.",
  ],
};
