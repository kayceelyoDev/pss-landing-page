/** The rules for a bug report. The form and the server use the same ones. No imports, so it can be tested alone. */

export const platforms = { windows: "Windows", android: "Android" } as const;
export const statuses = { new: "New", working: "Working on it", fixed: "Fixed", "not-a-bug": "Not a bug" } as const;
export const priorities = { high: "High", normal: "Normal", low: "Low" } as const;
export const sorts = { newest: "Newest first", oldest: "Oldest first", priority: "High priority first" } as const;

export type Platform = keyof typeof platforms;
export type Status = keyof typeof statuses;
export type Priority = keyof typeof priorities;
export type Sort = keyof typeof sorts;

/** Sent when the player does not know the version. */
export const UNKNOWN_VERSION = "unknown";

/** A field real visitors never see. Only programs that fill in everything write in it. */
export const TRAP_FIELD = "leave_empty";

export const LIMITS = { what: 4000, doing: 2000, version: 20, ship: 60, device: 100, email: 200, note: 4000, notice: 200 } as const;
export const MAX_SCREENSHOT_BYTES = 600_000;

export type NewReport = {
  what: string;
  doing: string;
  platform: Platform;
  version: string;
  ship: string;
  device: string;
  email: string;
};

export type ReportField = keyof NewReport | "screenshot" | "form";
export type ReportErrors = Partial<Record<ReportField, string>>;

/** What the server answers to a sent report. */
export type ReportAnswer = { number: number } | { errors: ReportErrors };

export function isPlatform(value: unknown): value is Platform {
  return typeof value === "string" && Object.hasOwn(platforms, value);
}

export function isStatus(value: unknown): value is Status {
  return typeof value === "string" && Object.hasOwn(statuses, value);
}

export function isPriority(value: unknown): value is Priority {
  return typeof value === "string" && Object.hasOwn(priorities, value);
}

/** Trims, uses one kind of line ending, and drops control characters, which the database refuses. */
export function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    .trim();
}

export const EMAIL_WRONG = "Write a full email address, such as juan@example.com, or leave it empty.";

export function isEmail(text: string): boolean {
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(text);
}

export function parseReport(form: FormData): { report: NewReport } | { errors: ReportErrors } {
  const text = (name: string) => cleanText(form.get(name));
  const errors: ReportErrors = {};

  if (form.get(TRAP_FIELD)) errors.form = "This looked like an automatic message, so it was not sent.";

  const platform = form.get("platform");
  if (!isPlatform(platform)) errors.platform = "Choose Windows or Android.";

  const report = {
    what: text("what"),
    doing: text("doing"),
    version: text("version") || UNKNOWN_VERSION,
    ship: text("ship"),
    device: text("device"),
    email: text("email"),
  };

  if (report.what.length < 10) errors.what = "Write what went wrong, in at least 10 letters.";
  for (const name of ["what", "doing", "version", "ship", "device", "email"] as const) {
    if (report[name].length > LIMITS[name]) errors[name] = `Make this shorter: at most ${LIMITS[name]} letters.`;
  }
  if (report.email && !errors.email && !isEmail(report.email)) errors.email = EMAIL_WRONG;

  if (!isPlatform(platform) || Object.keys(errors).length > 0) return { errors };
  return { report: { ...report, platform } };
}

export function isJpeg(bytes: Uint8Array): boolean {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

export function versionName(version: string): string {
  return version === UNKNOWN_VERSION ? "Version not known" : `Version ${version}`;
}

/** Date and time in the Philippines. */
export function formatMoment(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" }).format(date);
}
