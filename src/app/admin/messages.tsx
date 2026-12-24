"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AlertIcon, CheckIcon } from "@/components/icons";
import styles from "./admin.module.css";
import type { Result } from "./attempt";

/** What a change answered, with a sign for good or bad. Put it beside the button that was pressed. */
export function Message({ result, id }: { result: Result | null; id?: string }) {
  return (
    <p id={id} role="status" className={styles.message} data-good={result?.done}>
      {result && <Words result={result} />}
    </p>
  );
}

function Words({ result }: { result: Result }) {
  return (
    <>
      {result.done ? <CheckIcon /> : <AlertIcon />}
      <span>
        {result.message}{" "}
        {result.loggedOut && (
          <a href="/admin/login" target="_blank">
            Log in on a new tab
          </a>
        )}
      </span>
    </>
  );
}

const SECONDS_SHOWN = 6;
let current: Result | null = null;
const listeners = new Set<() => void>();

/** Shows a message at the bottom of the screen. It stays when another page opens. */
export function tell(result: Result | null): void {
  current = result;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** One place for all of them, in the layout of the admin. A problem stays until it is closed. */
export function Messages() {
  const result = useSyncExternalStore(subscribe, () => current, () => null);

  useEffect(() => {
    if (!result?.done) return;
    const timer = setTimeout(() => tell(null), SECONDS_SHOWN * 1000);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <div className={styles.messages} role="status">
      {result && (
        <div className={styles.told} data-good={result.done}>
          <Words result={result} />
          <button type="button" onClick={() => tell(null)}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}
