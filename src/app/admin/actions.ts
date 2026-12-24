"use server";

import { refresh } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, isAdmin, startSession } from "@/lib/admin";
import { forgetLogins, mayLogIn, visitorId } from "@/lib/limits";
import { cleanText, isStatus, LIMITS } from "@/lib/parse-report";
import { deleteReport, updateReport } from "@/lib/reports";

const LOGGED_OUT = "You are logged out. Copy your note, load this page again and log in.";

/** Gives back a message when the login failed. */
export async function logIn(_previous: string | null, form: FormData): Promise<string | null> {
  const who = visitorId(await headers());
  if (!(await mayLogIn(who))) return "Too many wrong passwords. Try again in an hour.";
  if (!(await startSession(String(form.get("password") ?? "")))) return "This password is not right.";
  await forgetLogins(who);
  refresh();
  return null;
}

export async function logOut(): Promise<void> {
  await endSession();
  redirect("/admin");
}

export async function saveReport(id: number, status: string, note: string): Promise<{ saved: boolean; message: string }> {
  if (!(await isAdmin())) return { saved: false, message: LOGGED_OUT };
  const text = cleanText(note);
  if (!Number.isInteger(id) || !isStatus(status)) return { saved: false, message: "This change is not possible." };
  if (text.length > LIMITS.note) return { saved: false, message: `The note is too long: at most ${LIMITS.note} letters.` };
  if (!(await updateReport(id, status, text))) return { saved: false, message: "This report no longer exists." };
  refresh();
  return { saved: true, message: "Saved" };
}

/** Gives back a message when it failed. After deleting, the list opens again at `listAddress`. */
export async function removeReport(id: number, listAddress: string): Promise<string> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (!Number.isInteger(id)) return "This report no longer exists.";
  await deleteReport(id);
  redirect(listAddress.startsWith("/admin?") ? listAddress : "/admin");
}
