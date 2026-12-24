"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { MINE_KEY } from "@/lib/parse-visit";

/** Tells the server which page was opened and which download button was pressed. It keeps nothing in the browser. */
export function VisitCounter() {
  const page = usePathname();

  useEffect(() => send({ page, from: cameFrom() }), [page]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest<HTMLElement>("a[data-download]");
      if (link) send({ click: link.dataset.download });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}

function send(what: Record<string, string | undefined>): void {
  if (navigator.webdriver || isMine()) return;
  // A beacon still arrives when the visitor leaves the page at once.
  navigator.sendBeacon("/api/count", JSON.stringify(what));
}

/** Only the name of the other website, never the page there. */
function cameFrom(): string {
  try {
    return new URL(document.referrer).hostname;
  } catch {
    return "";
  }
}

function isMine(): boolean {
  try {
    return localStorage.getItem(MINE_KEY) !== null;
  } catch {
    return false;
  }
}
