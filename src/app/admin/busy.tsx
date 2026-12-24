"use client";

import { useRouter } from "next/navigation";
import { useLinkStatus } from "next/link";
import { useTransition, type ReactNode } from "react";
import styles from "./admin.module.css";
import { attempt, type Result } from "./attempt";
import { tell } from "./messages";

/** A line that runs while something loads. Its parent needs a place of its own (position: relative). */
export function BusyLine({ on }: { on: boolean }) {
  return (
    <span className={styles.busy} data-on={on || undefined}>
      {on && <span className={styles.unseen}>Loading</span>}
    </span>
  );
}

/** Put this inside a Link. It shows that the next page is on its way. */
export function LinkBusy() {
  return <BusyLine on={useLinkStatus().pending} />;
}

type Props = {
  /** An answer with a link also opens that page. */
  action: () => Promise<Result & { link?: string }>;
  /** Whether success is told too, for changes that cannot be seen on the page */
  tellDone?: boolean;
  className?: string;
  children: ReactNode;
};

/** A button that does one thing on the server, and says so when that fails. */
export function ActionButton({ action, tellDone, className = "", children }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={`${className} ${styles.holdsBusy}`}
      aria-disabled={pending}
      onClick={() => {
        if (pending) return;
        start(async () => {
          const result: Result & { link?: string } = await attempt(action);
          if (!result.done || tellDone) tell(result);
          if (result.link) start(() => router.push(result.link ?? "/admin"));
        });
      }}
    >
      {children}
      <BusyLine on={pending} />
    </button>
  );
}
