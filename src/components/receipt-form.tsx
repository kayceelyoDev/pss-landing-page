"use client";

import Link from "@/components/link";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { parseReceipt, RECEIPT_LIMITS, type ReceiptAnswer, type ReceiptErrors, type ReceiptField } from "@/lib/parse-receipt";
import { TRAP_FIELD } from "@/lib/parse-report";
import { shrinkPicture } from "@/lib/shrink-picture";
import { CheckIcon } from "./icons";
import styles from "./report-form.module.css";

const NOT_SENT = "The receipt was not sent. Check your internet connection, then send it again. Everything is still here.";
const BROKEN = "Something went wrong on the website, not on your device. Wait a minute and send it again. Everything is still here.";

const LONGEST_WAIT = 60_000;

/** For a player who has donated. Only the picture is needed. */
export function ReceiptForm() {
  const [errors, setErrors] = useState<ReceiptErrors>({});
  const [picture, setPicture] = useState<{ file: Blob; url: string } | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<"with email" | "without email" | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  useEffect(() => () => {
    if (picture) URL.revokeObjectURL(picture.url);
  }, [picture]);

  function showErrors(found: ReceiptErrors) {
    setErrors(found);
    // After React has drawn the messages, go to the first one.
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus());
  }

  async function pick(file: File | undefined) {
    if (!file || preparing) return;
    setPreparing(true);
    const small = await shrinkPicture(file).catch(() => null);
    setPreparing(false);
    if (picker.current) picker.current.value = "";
    if (!small) return setErrors((old) => ({ ...old, picture: "This picture could not be opened. Choose a PNG or JPEG picture." }));
    setErrors((old) => ({ ...old, picture: undefined }));
    setPicture({ file: small, url: URL.createObjectURL(small) });
  }

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || preparing) return;

    const data = new FormData(event.currentTarget);
    const parsed = parseReceipt(data);
    const found: ReceiptErrors = "errors" in parsed ? parsed.errors : {};
    if (!picture) found.picture = "Choose the picture of your receipt.";
    if ("errors" in parsed || !picture) return showErrors(found);
    data.set("picture", picture.file, "receipt.jpg");

    setErrors({});
    setSending(true);
    try {
      const response = await fetch("/api/receipts", { method: "POST", body: data, signal: AbortSignal.timeout(LONGEST_WAIT) });
      // When the website itself breaks, the answer is a page and not a message.
      const answer = (await response.json().catch(() => ({ errors: { form: BROKEN } }))) as ReceiptAnswer;
      if ("errors" in answer) return showErrors(answer.errors);
      setPicture(null);
      setSent(parsed.receipt.email ? "with email" : "without email");
    } catch {
      showErrors({ form: NOT_SENT });
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className={styles.panel}>
        <h3 ref={thanks} tabIndex={-1} className={styles.thanks}>
          <CheckIcon />
          Thank you for your donation
        </h3>
        <p>Your receipt has arrived.{sent === "with email" && " I will write to you by email."}</p>
        <button type="button" className={styles.quiet} onClick={() => setSent(null)}>
          Send another receipt
        </button>
      </div>
    );
  }

  /** What a field needs so its hint and message are read out with it. */
  const field = (name: ReceiptField) => ({
    id: `receipt-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": `receipt-${name}-hint${errors[name] ? ` receipt-${name}-error` : ""}`,
  });
  const message = (name: ReceiptField) =>
    errors[name] && (
      <p id={`receipt-${name}-error`} className={styles.error}>
        {errors[name]}
      </p>
    );

  return (
    <form
      ref={form}
      className={styles.panel}
      method="post"
      action="/api/receipts"
      encType="multipart/form-data"
      noValidate
      onSubmit={onSubmit}
    >
      <noscript>
        <p>This form needs JavaScript. Turn it on in your browser, then load the page again.</p>
      </noscript>

      <div className={styles.field}>
        <label htmlFor="receipt-picture">Picture of your receipt</label>
        <p id="receipt-picture-hint" className={styles.hint}>
          A screenshot from GCash or Maya. Cover what I do not need to see, such as your phone number or your balance.
        </p>
        <p role="status" className={styles.preparing}>
          {preparing && "Preparing your picture…"}
        </p>
        {picture && (
          <div className={styles.preview}>
            {/* The picture is still only in this browser, so Next.js cannot resize it. */}
            <img src={picture.url} alt="Your receipt" />
            <button type="button" className={styles.quiet} onClick={() => setPicture(null)}>
              Remove picture
            </button>
          </div>
        )}
        <input
          {...field("picture")}
          ref={picker}
          type="file"
          accept="image/*"
          hidden={picture !== null || preparing}
          onChange={(event) => void pick(event.target.files?.[0])}
        />
        {message("picture")}
      </div>

      <div className={styles.field}>
        <label htmlFor="receipt-email">
          Your email <span className={styles.optional}>(optional)</span>
        </label>
        <p id="receipt-email-hint" className={styles.hint}>
          Only if you want an answer. I use it to write back to you, and for nothing else.
        </p>
        <input {...field("email")} name="email" type="email" autoComplete="email" maxLength={RECEIPT_LIMITS.email} />
        {message("email")}
      </div>

      <div className={styles.field}>
        <label htmlFor="receipt-words">
          Your message <span className={styles.optional}>(optional)</span>
        </label>
        <p id="receipt-words-hint" className={styles.hint}>
          For example your name, or what you would like to see in the game.
        </p>
        <textarea {...field("words")} name="words" rows={3} maxLength={RECEIPT_LIMITS.words} />
        {message("words")}
      </div>

      <div className={styles.trap} aria-hidden="true">
        <label htmlFor={`receipt-${TRAP_FIELD}`}>Leave this empty</label>
        <input id={`receipt-${TRAP_FIELD}`} name={TRAP_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {errors.form && (
        <p role="alert" tabIndex={-1} className={styles.failed}>
          {errors.form}
        </p>
      )}
      <button type="submit" className={styles.send} aria-disabled={sending || preparing}>
        {sending ? "Sending…" : "Send receipt"}
      </button>
      <p className={styles.hint}>
        Only I can see this. <Link href="/terms#privacy">What happens with your data</Link>
      </p>
    </form>
  );
}
