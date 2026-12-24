"use client";

import { useEffect, useRef, useState, type ChangeEvent, type ClipboardEvent, type ReactNode, type SubmitEvent } from "react";
import {
  LIMITS,
  parseReport,
  platforms,
  TRAP_FIELD,
  UNKNOWN_VERSION,
  type ReportAnswer,
  type ReportErrors,
  type ReportField,
} from "@/lib/parse-report";
import { draftOf, keepDraft, loadDraft } from "@/lib/report-draft";
import { shrinkPicture } from "@/lib/shrink-picture";
import { useOnline } from "@/lib/use-online";
import { CheckIcon } from "./icons";
import styles from "./report-form.module.css";

const NOT_SENT = "The report was not sent. Check your internet connection, then send it again. Your words are still here.";
const OFFLINE = "You are offline, so the report was not sent. Your words are kept. Send it when you are back.";
const TOO_SLOW = "The website did not answer in time. Your words are still here, so wait a minute and send it again.";
const BROKEN = "Something went wrong on the website, not on your device. Your words are still here, so wait a minute and send it again.";

const LONGEST_WAIT = 60_000;

type Props = { versions: string[]; ships: string[] };
type Screenshot = { file: Blob; url: string };

export function ReportForm({ versions, ships }: Props) {
  const [errors, setErrors] = useState<ReportErrors>({});
  const [sending, setSending] = useState(false);
  const [sentNumber, setSentNumber] = useState<number | null>(null);
  const [screenshot, setScreenshot] = useState<Screenshot | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [restored, setRestored] = useState<"words" | "words and picture" | null>(null);
  const online = useOnline();
  const form = useRef<HTMLFormElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sentNumber !== null) thanks.current?.focus();
  }, [sentNumber]);

  useEffect(() => {
    const draft = loadDraft();
    if (!draft || !form.current) return;
    for (const [name, value] of Object.entries(draft.fields)) {
      const field = form.current.elements.namedItem(name);
      // A version or ship that is no longer in the list stays on the first choice.
      if (field instanceof HTMLSelectElement && ![...field.options].some((option) => option.value === value)) continue;
      if (field && "value" in field) field.value = value;
    }
    setRestored(draft.hadPicture ? "words and picture" : "words");
  }, []);

  useEffect(() => () => {
    if (screenshot) URL.revokeObjectURL(screenshot.url);
  }, [screenshot]);

  function showErrors(found: ReportErrors) {
    setErrors(found);
    // After React has drawn the messages, go to the first field that needs a change.
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus());
  }

  async function pickPicture(file: File | undefined) {
    if (!file || preparing) return;
    setPreparing(true);
    const small = await shrinkPicture(file).catch(() => null);
    setPreparing(false);
    if (picker.current) picker.current.value = "";
    if (!small) {
      setErrors((old) => ({ ...old, screenshot: "This picture could not be opened. Choose a PNG or JPEG picture." }));
      return;
    }
    setErrors((old) => ({ ...old, screenshot: undefined }));
    setScreenshot({ file: small, url: URL.createObjectURL(small) });
    if (form.current) keepDraft(draftOf(new FormData(form.current), true));
  }

  /** Keeps the words, and takes away the message of a field as soon as it is right. */
  function onChange(event: ChangeEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    keepDraft(draftOf(data, screenshot !== null));
    const name = (event.target as unknown as HTMLInputElement).name as ReportField;
    if (!errors[name]) return;
    const parsed = parseReport(data);
    setErrors({ ...errors, [name]: "errors" in parsed ? parsed.errors[name] : undefined });
  }

  function startAgain() {
    keepDraft(null);
    form.current?.reset();
    setErrors({});
    setRestored(null);
    form.current?.querySelector("textarea")?.focus();
  }

  function onPaste(event: ClipboardEvent) {
    const picture = [...event.clipboardData.files].find((file) => file.type.startsWith("image/"));
    if (!picture) return;
    event.preventDefault();
    void pickPicture(picture);
  }

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || preparing) return;

    const data = new FormData(event.currentTarget);
    const parsed = parseReport(data);
    if ("errors" in parsed) return showErrors(parsed.errors);
    if (screenshot) data.set("screenshot", screenshot.file, "screenshot.jpg");

    if (!navigator.onLine) return showErrors({ form: OFFLINE });

    setErrors({});
    setSending(true);
    try {
      const response = await fetch("/api/reports", { method: "POST", body: data, signal: AbortSignal.timeout(LONGEST_WAIT) });
      // When the website itself breaks, the answer is a page and not a message.
      const answer = (await response.json().catch(() => ({ errors: { form: BROKEN } }))) as ReportAnswer;
      if ("number" in answer) {
        keepDraft(null);
        setRestored(null);
        setScreenshot(null);
        setSentNumber(answer.number);
      } else {
        showErrors(answer.errors);
      }
    } catch (error) {
      showErrors({ form: error instanceof DOMException && error.name === "TimeoutError" ? TOO_SLOW : NOT_SENT });
    } finally {
      setSending(false);
    }
  }

  if (sentNumber !== null) {
    return (
      <div className={styles.panel}>
        <h2 ref={thanks} tabIndex={-1} className={styles.thanks}>
          <CheckIcon />
          Thank you, your report is saved
        </h2>
        <p>It is report number {sentNumber}. You do not have to do anything else.</p>
        <button type="button" className={styles.send} onClick={() => setSentNumber(null)}>
          Report another bug
        </button>
      </div>
    );
  }

  /** What a field needs so its message is read out with it. */
  const field = (name: ReportField, hint?: boolean) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": [hint && `${name}-hint`, errors[name] && `${name}-error`].filter(Boolean).join(" ") || undefined,
  });

  return (
    <form
      ref={form}
      className={styles.panel}
      method="post"
      action="/api/reports"
      encType="multipart/form-data"
      noValidate
      onSubmit={onSubmit}
      onChange={onChange}
      onPaste={onPaste}
    >
      <noscript>
        <p>This form needs JavaScript. Turn it on in your browser, then load the page again.</p>
      </noscript>

      {restored && (
        <div className={styles.restored} role="status">
          <p>
            Your words from last time are back.
            {restored === "words and picture" && !screenshot && " Please choose the screenshot again."}
          </p>
          <button type="button" className={styles.quiet} onClick={startAgain}>
            Start again
          </button>
        </div>
      )}

      <Field name="what" label="What went wrong?" error={errors.what}>
        <textarea {...field("what")} rows={5} maxLength={LIMITS.what} required />
      </Field>

      <Field
        name="doing"
        label="What were you doing before it happened?"
        optional
        hint="For example: I loaded trucks in Cebu, then opened the map."
        error={errors.doing}
      >
        <textarea {...field("doing", true)} rows={3} maxLength={LIMITS.doing} />
      </Field>

      <fieldset className={styles.field} aria-describedby={errors.platform ? "platform-error" : undefined}>
        <legend>Where do you play?</legend>
        <div className={styles.choices}>
          {Object.entries(platforms).map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="platform" value={value} required aria-invalid={errors.platform ? true : undefined} />
              {label}
            </label>
          ))}
        </div>
        <ErrorText name="platform" text={errors.platform} />
      </fieldset>

      <div className={styles.pair}>
        <Field name="version" label="Game version" error={errors.version}>
          <select {...field("version")} defaultValue={versions[0]}>
            {versions.map((version) => (
              <option key={version}>{version}</option>
            ))}
            <option value={UNKNOWN_VERSION}>I am not sure</option>
          </select>
        </Field>
        <Field name="ship" label="Ship" error={errors.ship}>
          <select {...field("ship")}>
            <option value="">Not about one ship</option>
            {ships.map((ship) => (
              <option key={ship}>{ship}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field name="device" label="Your phone or computer" optional hint="For example: Galaxy A54, or RTX 3050 laptop." error={errors.device}>
        <input {...field("device", true)} type="text" maxLength={LIMITS.device} />
      </Field>

      <div className={styles.field}>
        <label htmlFor="screenshot">
          Screenshot <span className={styles.optional}>(optional)</span>
        </label>
        <p id="screenshot-hint" className={styles.hint}>
          Choose a picture, or copy one and paste it here.
        </p>
        <p role="status" className={styles.preparing}>
          {preparing && "Preparing your picture…"}
        </p>
        {screenshot && (
          <div className={styles.preview}>
            {/* The picture is still only in this browser, so Next.js cannot resize it. */}
            <img src={screenshot.url} alt="Your screenshot" />
            <button type="button" className={styles.quiet} onClick={() => {
                setScreenshot(null);
                if (form.current) keepDraft(draftOf(new FormData(form.current), false));
              }}>
              Remove picture
            </button>
          </div>
        )}
        <input
          ref={picker}
          id="screenshot"
          type="file"
          accept="image/*"
          hidden={screenshot !== null || preparing}
          aria-invalid={errors.screenshot ? true : undefined}
          aria-describedby={errors.screenshot ? "screenshot-hint screenshot-error" : "screenshot-hint"}
          onChange={(event) => void pickPicture(event.target.files?.[0])}
        />
        <ErrorText name="screenshot" text={errors.screenshot} />
      </div>

      <Field name="email" label="Your email" optional hint="Used only to ask you about this bug." error={errors.email}>
        <input {...field("email", true)} type="email" autoComplete="email" maxLength={LIMITS.email} />
      </Field>

      <div className={styles.trap} aria-hidden="true">
        <label htmlFor={TRAP_FIELD}>Leave this empty</label>
        <input id={TRAP_FIELD} name={TRAP_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {errors.form && (
        <p role="alert" tabIndex={-1} className={styles.failed}>
          {errors.form}
        </p>
      )}
      <p role="status" className={styles.offline}>
        {!online && !errors.form && "You are offline. You can go on writing, and send it when you are back."}
      </p>
      <button type="submit" className={styles.send} aria-disabled={sending || preparing}>
        {sending ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}

function Field(props: { name: ReportField; label: string; optional?: boolean; hint?: string; error?: string; children: ReactNode }) {
  const { name, label, optional, hint, error, children } = props;
  return (
    <div className={styles.field}>
      <label htmlFor={name}>
        {label} {optional && <span className={styles.optional}>(optional)</span>}
      </label>
      {hint && (
        <p id={`${name}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {children}
      <ErrorText name={name} text={error} />
    </div>
  );
}

function ErrorText({ name, text }: { name: ReportField; text?: string }) {
  return text ? (
    <p id={`${name}-error`} className={styles.error}>
      {text}
    </p>
  ) : null;
}
