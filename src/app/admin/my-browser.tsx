"use client";

import { useEffect } from "react";
import { MINE_KEY } from "@/lib/parse-visit";

/** Marks the browser of somebody who logged in, so the website does not count its visits. */
export function MyBrowser() {
  useEffect(() => {
    try {
      localStorage.setItem(MINE_KEY, "1");
    } catch {
      // Storage is off in this browser, so its visits are counted. Nothing else depends on it.
    }
  }, []);
  return null;
}
