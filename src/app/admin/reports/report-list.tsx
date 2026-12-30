"use client";

import Link from "@/components/link";
import { useState, useTransition } from "react";
import { priorities, statuses, type Priority, type Status } from "@/lib/parse-report";
import { changeMany, deleteMany } from "../actions";
import styles from "../admin.module.css";
import { attempt, type Result } from "../attempt";
import { LinkBusy } from "../busy";
import { tell } from "../messages";
import { StatusText } from "../status-text";

export type Row = {
  id: number;
  href: string;
  what: string;
  game: string;
  sent: string;
  status: Status;
  priority: Priority;
  hasScreenshot: boolean;
};

/** One page of reports. Tick some of them to change them together. */
export function ReportList({ rows, openedId }: { rows: Row[]; openedId?: number }) {
  const [ticked, setTicked] = useState<number[]>([]);
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();
  // A changed report can leave this list, and must not be changed again without being seen.
  const chosen = ticked.filter((id) => rows.some((row) => row.id === id));

  function tick(ids: number[]) {
    setTicked(ids);
    setAsking(false);
  }

  function run(action: () => Promise<Result>) {
    start(async () => {
      const answer = await attempt(action);
      if (answer.done) tick([]);
      // At the bottom of the screen, because the changed reports can leave this list, and the list with them.
      tell(answer);
    });
  }

  return (
    <>
      <div className={styles.bulk}>
        <label>
          <input
            type="checkbox"
            checked={chosen.length === rows.length}
            ref={(box) => {
              if (box) box.indeterminate = chosen.length > 0 && chosen.length < rows.length;
            }}
            onChange={(event) => tick(event.target.checked ? rows.map((row) => row.id) : [])}
          />
          {chosen.length > 0 ? `${chosen.length} chosen` : "Choose all"}
        </label>
        {chosen.length > 0 && !asking && (
          <>
            <Choice label="Set status" options={statuses} disabled={pending} onChoose={(status) => run(() => changeMany(chosen, { status }))} />
            <Choice label="Set priority" options={priorities} disabled={pending} onChoose={(priority) => run(() => changeMany(chosen, { priority }))} />
            <button type="button" className={styles.quiet} disabled={pending} onClick={() => setAsking(true)}>
              Delete…
            </button>
          </>
        )}
        {chosen.length > 0 && asking && (
          <>
            <span>{chosen.length === 1 ? "Delete this report for good?" : `Delete these ${chosen.length} reports for good?`}</span>
            <button type="button" className={styles.danger} disabled={pending} onClick={() => run(() => deleteMany(chosen))}>
              {pending ? "Deleting…" : "Delete"}
            </button>
            <button type="button" className={styles.quiet} disabled={pending} autoFocus onClick={() => setAsking(false)}>
              Keep
            </button>
          </>
        )}
        {pending && !asking && <span>Saving…</span>}
      </div>

      <ul className={styles.list}>
        {rows.map((row) => (
          <li key={row.id} data-open={row.id === openedId || undefined}>
            <input
              type="checkbox"
              aria-label={`Choose report ${row.id}`}
              checked={chosen.includes(row.id)}
              onChange={(event) => tick(event.target.checked ? [...chosen, row.id] : chosen.filter((id) => id !== row.id))}
            />
            <Link href={row.href} scroll={false} aria-current={row.id === openedId ? "true" : undefined}>
              <strong>{row.what}</strong>
              <span className={styles.more}>
                Number {row.id}. {row.game}
                {row.hasScreenshot && ", with screenshot"}
              </span>
              <span className={styles.state}>
                <StatusText status={row.status} />{" "}
                {row.priority !== "normal" && <span data-priority={row.priority}>{priorities[row.priority]} priority</span>}
              </span>
              <span className={styles.sent}>{row.sent}</span>
              <LinkBusy />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

type ChoiceProps = { label: string; options: Record<string, string>; disabled: boolean; onChoose: (value: string) => void };

/** A list that does something at once, and then shows its name again. */
function Choice({ label, options, disabled, onChoose }: ChoiceProps) {
  return (
    <select aria-label={label} value="" disabled={disabled} onChange={(event) => onChoose(event.target.value)}>
      <option value="" disabled>
        {label}
      </option>
      {Object.entries(options).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </select>
  );
}
