"use client";

import { useState, useTransition } from "react";
import { LIMITS, priorities, statuses, type Priority, type Status } from "@/lib/parse-report";
import { removeReport, saveReport, type Result } from "../actions";
import styles from "../admin.module.css";

const NO_ANSWER = "The website did not answer. Check your internet connection and try again.";

type Props = { id: number; status: Status; priority: Priority; note: string; listAddress: string };

/** The status, priority and private note of one report. Give it `key={id}`, so another report starts fresh. */
export function ReportEditor({ id, status, priority, note, listAddress }: Props) {
  const [newStatus, setNewStatus] = useState<string>(status);
  const [newPriority, setNewPriority] = useState<string>(priority);
  const [newNote, setNewNote] = useState(note);
  const [result, setResult] = useState<Result | null>(null);
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();

  function save() {
    start(async () => {
      setResult(await saveReport(id, { status: newStatus, priority: newPriority, note: newNote }).catch(() => ({ done: false, message: NO_ANSWER })));
    });
  }

  function remove() {
    start(async () => {
      const message = await removeReport(id, listAddress);
      if (message) setResult({ done: false, message });
    });
  }

  return (
    <form
      className={styles.editor}
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      onChange={() => setResult(null)}
    >
      <div className={styles.choices}>
        <div>
          <label htmlFor="status">Status</label>
          <select id="status" value={newStatus} onChange={(event) => setNewStatus(event.target.value)}>
            {Object.entries(statuses).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="priority">Priority</label>
          <select id="priority" value={newPriority} onChange={(event) => setNewPriority(event.target.value)}>
            {Object.entries(priorities).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <label htmlFor="note">My note</label>
      <textarea id="note" rows={4} maxLength={LIMITS.note} value={newNote} onChange={(event) => setNewNote(event.target.value)} />

      <div className={styles.buttons}>
        <button type="submit" className={styles.strong} disabled={pending}>
          Save
        </button>
        <p role="status" className={result?.done === false ? styles.bad : undefined}>
          {result?.message}
        </p>
        {asking ? (
          <div className={styles.sure}>
            <span>Delete this report for good?</span>
            <button type="button" className={styles.danger} disabled={pending} onClick={remove}>
              Delete
            </button>
            <button type="button" className={styles.quiet} autoFocus onClick={() => setAsking(false)}>
              Keep
            </button>
          </div>
        ) : (
          <button type="button" className={`${styles.quiet} ${styles.right}`} onClick={() => setAsking(true)}>
            Delete…
          </button>
        )}
      </div>
    </form>
  );
}
