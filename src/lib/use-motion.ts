"use client";

import { useSyncExternalStore } from "react";

const KEY = "pss-motion";
const EVENT = "pss-motion-change";
const REDUCED = "(prefers-reduced-motion: reduce)";

type Choice = "on" | "off" | null;

/** What the visitor picked with the switch in the footer: undefined until it has been looked up. */
let choice: Choice | undefined;

export function getChoice(): Choice {
  if (choice === undefined) {
    try {
      const saved = localStorage.getItem(KEY);
      choice = saved === "on" || saved === "off" ? saved : null;
    } catch {
      choice = null; // storage can be switched off in the browser
    }
  }
  return choice;
}

/** The visitor's own choice wins. Without one, follow the system's "reduce motion" and the browser's data saver. */
function isAllowed(): boolean {
  const picked = getChoice();
  if (picked) return picked === "on";
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !matchMedia(REDUCED).matches && !connection?.saveData;
}

function subscribe(onChange: () => void): () => void {
  const media = matchMedia(REDUCED);
  media.addEventListener("change", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

/** Whether pictures and ships on the page may move. */
export function useMotion(): boolean {
  return useSyncExternalStore(subscribe, isAllowed, () => false);
}

export function setMotion(on: boolean): void {
  choice = on ? "on" : "off";
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // the choice then lasts for this visit only
  }
  window.dispatchEvent(new Event(EVENT));
}
