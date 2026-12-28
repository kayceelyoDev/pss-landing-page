"use server";

import { refresh, revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminAddress } from "@/lib/admin-address";
import { endOtherSessions, endSession, isAdmin, startSession } from "@/lib/admin";
import { removeCode, renameCode, saveCode, saveDonationPage } from "@/lib/donations";
import { forgetLogins, mayLogIn, visitorId, WRONG_PASSWORDS_PER_HOUR } from "@/lib/limits";
import { forgetAbout, forgetReports, notify, readAbout, readAboutReports, readAll, receiptLink, setRead } from "@/lib/notifications";
import { MAX_CODE_BYTES, parseDonations, ways } from "@/lib/parse-donations";
import { cleanText, isJpeg, isPriority, isStatus, LIMITS } from "@/lib/parse-report";
import { countryName, countryOf, deviceOf } from "@/lib/parse-visit";
import { deleteReceipt, setReceiptDone } from "@/lib/receipts";
import { changeReports, deleteReports, PAGE_SIZE, updateReport } from "@/lib/reports";
import { parseSettings, saveSettings } from "@/lib/settings";
import { SETTINGS_TAG } from "@/lib/site-settings";
import type { Result } from "./attempt";

const LOGGED_OUT: Result = { done: false, message: "You are logged out, so nothing was changed. Log in, then press the button here again.", loggedOut: true };
const IMPOSSIBLE: Result = { done: false, message: "This change is not possible." };

/** Gives back a message when the login failed. */
export async function logIn(form: FormData): Promise<string | null> {
  const from = await headers();
  const who = visitorId(from);
  const device = deviceOf(from.get("user-agent") ?? "");
  const country = countryOf(from);
  const place = country ? `${device}, ${countryName(country)}` : device;

  if (!(await mayLogIn(who))) {
    await notify({
      kind: "login",
      title: `Somebody typed a wrong password ${WRONG_PASSWORDS_PER_HOUR} times`,
      body: `${place}. They are locked out for an hour. If this was not you, make sure your password is long.`,
      link: "/admin/settings",
      once: `wrong ${who} ${new Date().toISOString().slice(0, 13)}`,
    });
    return "Too many wrong passwords. Try again in an hour.";
  }
  if (!(await startSession(String(form.get("password") ?? "")))) return "This password is not right.";
  await forgetLogins(who);
  await notify({
    kind: "login",
    title: "First login from a new kind of device or country",
    body: `${place}. If this was not you, change ADMIN_PASSWORD.`,
    link: "/admin/settings",
    once: `login ${place}`,
  });
  redirect(adminAddress(form.get("to")));
}

export async function logOut(): Promise<Result> {
  await endSession();
  return { done: true, message: "You are logged out" };
}

export async function logOutOthers(): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  await endOtherSessions();
  return { done: true, message: "Every other browser is logged out" };
}

export async function saveReport(id: number, change: { status: string; priority: string; note: string }): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  const { status, priority } = change;
  const note = cleanText(change.note);
  if (!Number.isInteger(id) || !isStatus(status) || !isPriority(priority)) return IMPOSSIBLE;
  if (note.length > LIMITS.note) return { done: false, message: `The note is too long: at most ${LIMITS.note} letters.` };
  if (!(await updateReport(id, { status, priority, note }))) return { done: false, message: "This report no longer exists." };
  refresh();
  return { done: true, message: "Saved" };
}

function areIds(ids: unknown): ids is number[] {
  return Array.isArray(ids) && ids.length > 0 && ids.length <= PAGE_SIZE && ids.every((id) => Number.isInteger(id) && id > 0 && id < 1e9);
}

export async function changeMany(ids: number[], change: { status?: string; priority?: string }): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  const { status, priority } = change;
  if (!areIds(ids) || (status !== undefined && !isStatus(status)) || (priority !== undefined && !isPriority(priority))) return IMPOSSIBLE;
  const count = await changeReports(ids, { status, priority });
  await readAboutReports(ids);
  refresh();
  return { done: true, message: count === 1 ? "Changed 1 report" : `Changed ${count} reports` };
}

export async function deleteMany(ids: number[]): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (!areIds(ids)) return IMPOSSIBLE;
  const count = await deleteReports(ids);
  await forgetReports(ids);
  refresh();
  return { done: true, message: count === 1 ? "Deleted 1 report" : `Deleted ${count} reports` };
}

/** Deletes the report that is open. The browser then opens the list again, so this page is not drawn once more. */
export async function removeReport(id: number): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (!areIds([id])) return IMPOSSIBLE;
  await deleteReports([id]);
  await forgetReports([id]);
  return { done: true, message: `Deleted report ${id}` };
}

/** The report is open on the screen, so its notification is read too. */
export async function sawReport(id: number): Promise<void> {
  if ((await isAdmin()) && Number.isInteger(id) && (await readAboutReports([id]))) refresh();
}

export async function markReceipt(id: number, done: boolean): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (!areIds([id]) || typeof done !== "boolean") return IMPOSSIBLE;
  if (!(await setReceiptDone(id, done))) return { done: false, message: "This receipt no longer exists." };
  await readAbout([receiptLink(id)]);
  refresh();
  return { done: true, message: done ? `Receipt ${id} is done` : `Receipt ${id} is new again` };
}

export async function removeReceipt(id: number): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (!areIds([id])) return IMPOSSIBLE;
  await deleteReceipt(id);
  await forgetAbout([receiptLink(id)]);
  refresh();
  return { done: true, message: `Deleted receipt ${id}` };
}

/** Marks a notification as read and gives the page it is about. */
export async function openNotification(id: number): Promise<Result & { link?: string }> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (!Number.isInteger(id)) return IMPOSSIBLE;
  const link = await setRead(id, true);
  if (link?.startsWith("/admin")) return { done: true, message: "", link };
  refresh();
  return { done: true, message: "" };
}

export async function markNotification(id: number, read: boolean): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (!Number.isInteger(id)) return IMPOSSIBLE;
  await setRead(id, read);
  refresh();
  return { done: true, message: "" };
}

export async function markAllRead(): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  await readAll();
  refresh();
  return { done: true, message: "Marked all as read" };
}

export async function changeSettings(values: Record<string, unknown>): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (typeof values !== "object" || values === null) return IMPOSSIBLE;
  const settings = parseSettings(values);
  if (settings.noticeOn && !settings.notice) return { done: false, message: "Write the notice first, or turn it off." };
  await saveSettings(settings);
  showOnWebsite();
  return { done: true, message: "Saved. The website uses it now." };
}

export async function changeDonations(form: FormData): Promise<Result> {
  if (!(await isAdmin())) return LOGGED_OUT;
  if (!(form instanceof FormData)) return IMPOSSIBLE;
  const { on, words, codes } = parseDonations(form);

  // Every picture is looked at before anything is saved.
  const pictures = new Map<string, Uint8Array>();
  for (const { way, picture } of codes) {
    if (!picture) continue;
    const jpeg = picture.size <= MAX_CODE_BYTES ? new Uint8Array(await picture.arrayBuffer()) : null;
    if (!jpeg || !isJpeg(jpeg)) return { done: false, message: `The ${ways[way]} picture cannot be used. Choose another one.` };
    pictures.set(way, jpeg);
  }

  for (const { way, holder, remove } of codes) {
    const jpeg = pictures.get(way);
    if (jpeg) await saveCode(way, holder, jpeg);
    else if (remove) await removeCode(way);
    else await renameCode(way, holder);
  }
  await saveDonationPage(on, words);
  showOnWebsite();
  return { done: true, message: "Saved. The website uses it now." };
}

function showOnWebsite(): void {
  updateTag(SETTINGS_TAG);
  revalidatePath("/", "layout");
}
