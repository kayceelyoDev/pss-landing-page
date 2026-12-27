"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./admin.module.css";

const EVERY = 10_000;
/** The free database sleeps when nobody asks it anything. A page that was left open must not keep it awake all month. */
const IDLE = 30 * 60_000;
const LONGEST_WAIT = 15_000;

type State = "live" | "failed" | "paused" | "out";

/**
 * Keeps the page up to date. It only draws the page again when something changed, and never while the database or the
 * login does not answer, so words that are being typed stay where they are.
 */
export function LiveUpdate({ mark }: { /** What the page shows now, see change-mark.ts */ mark: string }) {
  const [state, setState] = useState<State>("live");
  const shown = useRef(mark);
  const router = useRouter();

  useEffect(() => {
    shown.current = mark;
  }, [mark]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let asking = false;
    let paused = false;
    let gone = false;
    let used = Date.now();

    async function look() {
      clearTimeout(timer);
      if (asking || document.hidden) return;
      if (Date.now() - used > IDLE) {
        paused = true;
        return setState("paused");
      }
      asking = true;
      const answer = await ask();
      asking = false;
      if (gone) return;
      setState(answer.state);
      if (answer.mark !== undefined && answer.mark !== shown.current) router.refresh();
      timer = setTimeout(look, EVERY);
    }

    function onUse() {
      used = Date.now();
      if (!paused) return;
      paused = false;
      void look();
    }

    function onShow() {
      if (document.hidden) return;
      onUse();
      void look();
    }

    timer = setTimeout(look, EVERY);
    document.addEventListener("visibilitychange", onShow);
    const signs = ["pointermove", "pointerdown", "keydown", "scroll"];
    for (const sign of signs) window.addEventListener(sign, onUse, { passive: true });
    return () => {
      gone = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onShow);
      for (const sign of signs) window.removeEventListener(sign, onUse);
    };
  }, [router]);

  return (
    <p className={styles.live} data-state={state} role="status">
      {state === "live" && "Updates by itself"}
      {state === "failed" && "No connection, trying again"}
      {state === "paused" && "Updates are paused. Click or touch the page to go on."}
      {state === "out" && (
        <>
          You are logged out.{" "}
          <a href="/admin/login" target="_blank">
            Log in on a new tab
          </a>
        </>
      )}
    </p>
  );
}

async function ask(): Promise<{ state: State; mark?: string }> {
  try {
    const response = await fetch("/admin/pulse", { cache: "no-store", signal: AbortSignal.timeout(LONGEST_WAIT) });
    if (response.status === 401) return { state: "out" };
    if (!response.ok) return { state: "failed" };
    return { state: "live", mark: ((await response.json()) as { mark: string }).mark };
  } catch {
    return { state: "failed" };
  }
}
