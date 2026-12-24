"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LIMITS, priorities, statuses, type Priority, type Status } from "@/lib/parse-report";
import { removeReport, saveReport } from "../actions";
import styles from "../admin.module.css";
import { attempt, type Result } from "../attempt";
import { Message, tell } from "../messages";
import { useUnsaved } from "../unsaved";

type Props = { id: number; status: Status; priority: Priority; note: string; listAddress: string };

/** The status, priority and private note of one report. Give it `key={id}`, so another report starts fresh. */
export function ReportEditor({ id, status, priority, note, listAddress }: Props) {
  const [newStatus, setNewStatus] = useState<string>(status);
  const [newPriority, setNewPriority] = useState<string>(priority);
  const [newNote, setNewNote] = useState(note);
  const [result, setResult] = useState<Result | null>(null);
  const [asking, setAsking] = useState(false);
  const [saved, setSaved] = useState({ status: status as string, priority: priority as string, note });
  const [deleting, startDeleting] = useTransition();
  const [saving, startSaving] = useTransition();
  const router = useRouter();
  const pending = deleting || saving;
  const changed = newStatus !== saved.status || newPriority !== saved.priority || newNote !== saved.note;
  useUnsaved(changed && !deleting);

  function save() {
    const now = { status: newStatus, priority: newPriority, note: newNote };
    setResult(null);
    startSaving(async () => {
      const answer = await attempt(() => saveReport(id, now));
      if (answer.done) setSaved(now);
      setResult(answer);
    });
  }

  function remove() {
    setResult(null);
    startDeleting(async () => {
      const answer = await attempt(() => removeReport(id));
      if (!answer.done) return setResult(answer);
      tell(answer);
      startDeleting(() => router.push(listAddress, { scroll: false }));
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
          {saving ? "Saving…" : "Save"}
        </button>
        <Message result={result} />
        {changed && !result && !pending && <p className={styles.hint}>Not saved yet</p>}
        {asking ? (
          <div className={styles.sure}>
            <span>Delete this report for good?</span>
            <button type="button" className={styles.danger} disabled={pending} onClick={remove}>
              {deleting ? "Deleting…" : "Delete"}
            </button>
            <button type="button" className={styles.quiet} disabled={pending} autoFocus onClick={() => setAsking(false)}>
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
