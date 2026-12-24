import { cookies } from "next/headers";
import { cache } from "react";
import { checkToken, makeToken, same, SESSION_SECONDS, startOf } from "./session-token";
import { endLoginsBefore, loginsCountFrom } from "./settings";

const COOKIE = "pss_admin";
export const MIN_PASSWORD = 12;

/** The admin password, or null while none that is long enough is set. */
export function adminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD ?? "";
  return password.length >= MIN_PASSWORD ? password : null;
}

/** Every admin page, action and picture asks this first. */
export const isAdmin = cache(async (): Promise<boolean> => {
  const password = adminPassword();
  const token = (await cookies()).get(COOKIE)?.value;
  if (!password || !token || !checkToken(token, password)) return false;
  return startOf(token) >= (await loginsCountFrom());
});

/** Logs in if the password is right. */
export async function startSession(attempt: string): Promise<boolean> {
  const password = adminPassword();
  if (!password || !same(attempt, password)) return false;
  await giveCookie(password, Date.now());
  return true;
}

async function giveCookie(password: string, now: number): Promise<void> {
  (await cookies()).set(COOKIE, makeToken(password, now), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

/** Ends every login, and gives this browser a fresh one. */
export async function endOtherSessions(): Promise<void> {
  const password = adminPassword();
  if (!password) return;
  const now = Date.now();
  await endLoginsBefore(now);
  await giveCookie(password, now);
}
