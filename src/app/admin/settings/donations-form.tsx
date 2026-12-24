"use client";

import { useEffect, useState, useTransition } from "react";
import { DONATION_LIMITS, MAX_CODE_BYTES, wayNames, ways, type DonationCode, type Donations, type Way } from "@/lib/parse-donations";
import { shrinkPicture } from "@/lib/shrink-picture";
import { SafePicture } from "@/components/safe-picture";
import { changeDonations } from "../actions";
import styles from "../admin.module.css";
import { attempt, type Result } from "../attempt";
import { Message } from "../messages";
import { Panel } from "../panels";
import { useUnsaved } from "../unsaved";

export function DonationsForm({ donations }: { donations: Donations }) {
  const [on, setOn] = useState(donations.on);
  const [words, setWords] = useState(donations.words);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  const [changed, setChanged] = useState(false);
  /** Pictures that are being made smaller */
  const [preparing, setPreparing] = useState(0);
  useUnsaved(changed);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setResult(null);
        start(async () => {
          const answer = await attempt(() => changeDonations(form));
          if (answer.done) setChanged(false);
          setResult(answer);
        });
      }}
      onChange={() => {
        setResult(null);
        setChanged(true);
      }}
    >
      <Panel title="Donations">
        <label className={styles.switch}>
          <span>
            <strong>Accept donations</strong>
            <span>
              {donations.codes.length > 0
                ? "Shows the Donate page and its links on the website."
                : "The Donate page and its links appear when you add your first QR code."}
            </span>
          </span>
          <input type="checkbox" role="switch" name="on" checked={on} onChange={(event) => setOn(event.target.checked)} />
        </label>

        <div className={styles.notice}>
          <label htmlFor="words">Your message to players</label>
          <textarea
            id="words"
            name="words"
            rows={6}
            maxLength={DONATION_LIMITS.words}
            value={words}
            onChange={(event) => setWords(event.target.value)}
            aria-describedby="words-help"
          />
          <p id="words-help">An empty line starts a new paragraph. Leave it all empty to get the first message back.</p>
        </div>

        <div className={styles.codes}>
          {wayNames.map((way) => {
            const code = donations.codes.find((saved) => saved.way === way);
            // A saved picture has a new mark, so its part of the form starts fresh.
            return <CodePicker key={`${way} ${code?.mark}`} way={way} code={code} onPreparing={(on) => setPreparing((count) => count + (on ? 1 : -1))} />;
          })}
        </div>

        <div className={styles.buttons}>
          <button type="submit" className={styles.strong} disabled={pending || preparing > 0}>
            {pending ? "Saving…" : preparing > 0 ? "Preparing the picture…" : "Save donations"}
          </button>
          <Message result={result} />
          {changed && !result && !pending && <p className={styles.hint}>Not saved yet</p>}
        </div>
      </Panel>
    </form>
  );
}

function CodePicker({ way, code, onPreparing }: { way: Way; code?: DonationCode; onPreparing: (on: boolean) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [removed, setRemoved] = useState(false);
  const [failed, setFailed] = useState(false);
  const shown = picked ?? (code && !removed ? `/admin/donation-code/${way}?v=${code.mark}` : null);

  useEffect(() => () => {
    if (picked) URL.revokeObjectURL(picked);
  }, [picked]);

  async function pick(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return setPicked(null);
    onPreparing(true);
    const small = await shrinkPicture(file, MAX_CODE_BYTES).catch(() => null);
    onPreparing(false);
    setFailed(!small);
    if (!small) {
      input.value = "";
      return setPicked(null);
    }
    // The form then sends the small picture in place of the big one.
    const files = new DataTransfer();
    files.items.add(new File([small], `${way}.jpg`, { type: "image/jpeg" }));
    input.files = files.files;
    setPicked(URL.createObjectURL(small));
  }

  return (
    <fieldset className={styles.code}>
      <legend>{ways[way]}</legend>
      {/* One of these pictures is still only in this browser, so Next.js cannot resize it. */}
      {shown ? <SafePicture key={shown} src={shown} alt={`Your ${ways[way]} QR code`} failed="The picture did not load." /> : <p className={styles.hint}>No QR code yet</p>}

      <label htmlFor={`${way}-picture`}>{shown ? "Choose another picture" : "Picture of your QR code"}</label>
      <input id={`${way}-picture`} name={`${way}-picture`} type="file" accept="image/*" onChange={(event) => void pick(event.currentTarget)} />
      {failed && (
        <p role="alert" className={styles.bad}>
          This picture could not be opened. Choose a PNG or JPEG picture.
        </p>
      )}

      {shown && (
        <>
          <label htmlFor={`${way}-holder`}>Name on the account</label>
          <input
            id={`${way}-holder`}
            name={`${way}-holder`}
            type="text"
            maxLength={DONATION_LIMITS.holder}
            defaultValue={code?.holder}
            autoComplete="off"
            aria-describedby={`${way}-holder-help`}
          />
          <p id={`${way}-holder-help`} className={styles.hint}>
            Everyone can read it. Write it as the app shows it, such as JU•• D., so players can check it. You can leave it empty.
          </p>
        </>
      )}

      {code && !picked && (
        <label className={styles.remove}>
          <input type="checkbox" name={`${way}-remove`} checked={removed} onChange={(event) => setRemoved(event.target.checked)} />
          Remove this QR code when I save
        </label>
      )}
    </fieldset>
  );
}
