"use client";

import { useState, useTransition, type ReactNode } from "react";
import { LIMITS } from "@/lib/parse-report";
import type { Settings } from "@/lib/settings";
import { changeSettings } from "../actions";
import styles from "../admin.module.css";
import { attempt, type Result } from "../attempt";
import { Message } from "../messages";
import { Panel } from "../panels";
import { useUnsaved } from "../unsaved";

type Switches = { [Name in keyof Settings]: Settings[Name] extends boolean ? Name : never }[keyof Settings];

export function SettingsForm({ settings, visitsLocked }: { settings: Settings; /** COUNT_VISITS is off on the server */ visitsLocked: boolean }) {
  const [values, setValues] = useState(settings);
  const [saved, setSaved] = useState(settings);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  const changed = (Object.keys(values) as (keyof Settings)[]).some((name) => values[name] !== saved[name]);
  useUnsaved(changed);

  function change(part: Partial<Settings>) {
    setValues({ ...values, ...part });
    setResult(null);
  }

  function row(name: Switches, label: string, help: ReactNode, disabled = false) {
    return (
      <label className={styles.switch}>
        <span>
          <strong>{label}</strong>
          <span>{help}</span>
        </span>
        <input type="checkbox" role="switch" checked={values[name]} disabled={disabled} onChange={(event) => change({ [name]: event.target.checked })} />
      </label>
    );
  }

  return (
    <form
      className={styles.settings}
      onSubmit={(event) => {
        event.preventDefault();
        setResult(null);
        start(async () => {
          const answer = await attempt(() => changeSettings(values));
          if (answer.done) setSaved(values);
          setResult(answer);
        });
      }}
    >
      <Panel title="Website">
        {row("noticeOn", "Show a notice", "One line above every page, for example when a new version is coming.")}
        <div className={styles.notice}>
          <label htmlFor="notice">Words of the notice</label>
          <textarea
            id="notice"
            rows={2}
            maxLength={LIMITS.notice}
            value={values.notice}
            onChange={(event) => change({ notice: event.target.value })}
            aria-describedby="notice-left"
          />
          <p id="notice-left">{LIMITS.notice - values.notice.length} letters left</p>
        </div>
        {row("reportsOpen", "Accept bug reports", "When this is off, the report page says that reports are closed for now.")}
        {row(
          "countVisits",
          "Count visits",
          visitsLocked
            ? "Turned off by COUNT_VISITS in Vercel."
            : "Turn this off when the free database runs out of hours. The game goes on counting its players.",
          visitsLocked,
        )}
      </Panel>

      <Panel title="Notifications">
        {row("tellReports", "New bug reports", "Every report a player sends")}
        {row("tellDonations", "Donation receipts", "When somebody sends a receipt after a donation")}
        {row("tellPlayers", "Players", "The first player, then 10, 25, 50, 100 and more")}
        {row("tellVersions", "New versions", "When a version from GitHub is on the website")}
        {row("tellLogins", "Logins", "A new kind of device or country, and many wrong passwords")}
      </Panel>

      <div className={styles.save}>
        <button type="submit" className={styles.strong} disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </button>
        <Message result={result} />
        {changed && !result && !pending && <p className={styles.hint}>Not saved yet</p>}
      </div>
    </form>
  );
}
