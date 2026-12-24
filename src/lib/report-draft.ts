/** Keeps an unsent bug report in the player's own browser. Email and picture are never kept. */

const KEY = "pss-report-draft";
const DAYS_KEPT = 7;
const FIELDS = ["what", "doing", "platform", "version", "ship", "device"] as const;

export type Draft = { fields: Partial<Record<(typeof FIELDS)[number], string>>; hadPicture: boolean };

export function readDraft(text: string | null, now: number): Draft | null {
  let kept: unknown;
  try {
    kept = JSON.parse(text ?? "null");
  } catch {
    return null;
  }
  if (typeof kept !== "object" || kept === null) return null;
  const { at, fields, hadPicture } = kept as Record<string, unknown>;
  if (typeof at !== "number" || now - at > DAYS_KEPT * 86_400_000 || typeof fields !== "object" || fields === null) return null;
  const known = FIELDS.flatMap((name) => {
    const value = (fields as Record<string, unknown>)[name];
    return typeof value === "string" && value ? [[name, value]] : [];
  });
  const draft: Draft = { fields: Object.fromEntries(known), hadPicture: hadPicture === true };
  return isWorthKeeping(draft) ? draft : null;
}

export function writeDraft(draft: Draft, now: number): string {
  return JSON.stringify({ at: now, ...draft });
}

/** Choices alone are quick to make again, words are not. */
export function isWorthKeeping({ fields }: Draft): boolean {
  return Boolean(fields.what?.trim() || fields.doing?.trim() || fields.device?.trim());
}

export function draftOf(form: FormData, hadPicture: boolean): Draft {
  return { fields: Object.fromEntries(FIELDS.map((name) => [name, String(form.get(name) ?? "")])), hadPicture };
}

export function loadDraft(): Draft | null {
  try {
    return readDraft(localStorage.getItem(KEY), Date.now());
  } catch {
    return null; // storage can be switched off in the browser
  }
}

/** Null forgets it. */
export function keepDraft(draft: Draft | null): void {
  try {
    if (draft && isWorthKeeping(draft)) localStorage.setItem(KEY, writeDraft(draft, Date.now()));
    else localStorage.removeItem(KEY);
  } catch {
    // Without storage the words last as long as the page is open.
  }
}
