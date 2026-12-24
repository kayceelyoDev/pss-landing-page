"use client";

import { useEffect } from "react";

const QUESTION = "You have changes that are not saved. Leave without saving?";

/** How many forms on this page have changes that are not saved. */
let waiting = 0;

/** Asks before something opens another page. Links do this by themselves. */
export function mayLeave(): boolean {
  return waiting === 0 || window.confirm(QUESTION);
}

/** Warns when somebody leaves the page while `unsaved` is true. */
export function useUnsaved(unsaved: boolean): void {
  useEffect(() => {
    if (!unsaved) return;
    if (waiting++ === 0) listen(true);
    return () => {
      if (--waiting === 0) listen(false);
    };
  }, [unsaved]);
}

function listen(on: boolean): void {
  const change = on ? "addEventListener" : "removeEventListener";
  window[change]("beforeunload", onClose as EventListener);
  // Before React sees the press, so a link does nothing when the answer is no.
  window[change]("click", onPress as EventListener, true);
}

/** Closing the tab, loading it again, or opening another website. The browser asks with its own words. */
function onClose(event: BeforeUnloadEvent): void {
  event.preventDefault();
}

/** Links inside the website change the page without closing it. */
function onPress(event: MouseEvent): void {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element && event.target.closest("a");
  if (!link || link.target === "_blank" || link.hasAttribute("download") || link.origin !== location.origin) return;
  if (mayLeave()) return;
  event.preventDefault();
  event.stopPropagation();
}
