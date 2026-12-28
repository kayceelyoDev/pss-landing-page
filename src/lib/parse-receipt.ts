/** The rules for a donation receipt. The form and the server use the same ones. */
import { cleanText, EMAIL_WRONG, isEmail, TRAP_FIELD } from "./parse-report.ts";

export const RECEIPT_LIMITS = { words: 1000, email: 200 } as const;

export type NewReceipt = { /** Name, wishes, anything the player wants to say */ words: string; email: string };

export type ReceiptField = keyof NewReceipt | "picture" | "form";
export type ReceiptErrors = Partial<Record<ReceiptField, string>>;

/** What the server answers to a sent receipt. */
export type ReceiptAnswer = { saved: true } | { errors: ReceiptErrors };

export function parseReceipt(form: FormData): { receipt: NewReceipt } | { errors: ReceiptErrors } {
  const errors: ReceiptErrors = {};
  if (form.get(TRAP_FIELD)) errors.form = "This looked like an automatic message, so it was not sent.";

  const receipt = { words: cleanText(form.get("words")), email: cleanText(form.get("email")) };
  for (const name of ["words", "email"] as const) {
    if (receipt[name].length > RECEIPT_LIMITS[name]) errors[name] = `Make this shorter: at most ${RECEIPT_LIMITS[name]} letters.`;
  }
  if (receipt.email && !errors.email && !isEmail(receipt.email)) errors.email = EMAIL_WRONG;

  return Object.keys(errors).length > 0 ? { errors } : { receipt };
}
