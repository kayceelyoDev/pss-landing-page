"use client";

import { useState, useTransition } from "react";
import { LIMITS, statuses, type Status } from "@/lib/parse-report";
import { removeReport, saveReport } from "./actions";
import styles from "./admin.module.css";

const NO_ANSWER = "The website did not answer. Check your internet connection and try again.";

type Props = { id: number; status: Status; note: string; listAddress: string };

/** The status and private note of one report. Give it `key={id}`, so another report starts fresh. */
export function ReportEditor({ id, status, note, listAddress }: Props) {
  const [newStatus, setNewStatus] = useState<string>(status);
  const [newNote, setNewNote] = useState(note);
  const [result, setResult] = useState<{ saved: boolean; message: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [pending, start] = useTransition();

  function save() {
    start(async () => {
      setResult(await saveReport(id, newStatus, newNote).catch(() => ({ saved: false, message: NO_ANSWER })));
    });
  }

  function remove() {
    start(async () => {
      const message = await removeReport(id, listAddress);
      if (message) setResult({ saved: false, message });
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
      <label htmlFor="status">Status</label>
      <select id="status" value={newStatus} onChange={(event) => setNewStatus(event.target.value)}>
        {Object.entries(statuses).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <label htmlFor="note">My note</label>
      <textarea id="note" rows={4} maxLength={LIMITS.note} value={newNote} onChange={(event) => setNewNote(event.target.value)} />

      <div className={styles.buttons}>
        <button type="submit" className={styles.main} disabled={pending}>
          Save
        </button>
        <p role="status" className={result?.saved === false ? styles.bad : undefined}>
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
