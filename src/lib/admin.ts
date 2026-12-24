import { cookies } from "next/headers";
import { checkToken, makeToken, same, SESSION_SECONDS } from "./session-token";

const COOKIE = "pss_admin";
export const MIN_PASSWORD = 12;

/** The admin password, or null while none that is long enough is set. */
export function adminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD ?? "";
  return password.length >= MIN_PASSWORD ? password : null;
}

/** Every admin page, action and picture asks this first. */
export async function isAdmin(): Promise<boolean> {
  const password = adminPassword();
  const token = (await cookies()).get(COOKIE)?.value;
  return Boolean(password && token && checkToken(token, password));
}

/** Logs in if the password is right. */
export async function startSession(attempt: string): Promise<boolean> {
  const password = adminPassword();
  if (!password || !same(attempt, password)) return false;
  (await cookies()).set(COOKIE, makeToken(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: SESSION_SECONDS,
  });
  return true;
}

export async function endSession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}
