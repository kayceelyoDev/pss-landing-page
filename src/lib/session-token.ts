import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

/** Proof that somebody knew the admin password. It is signed with the password, so a new password ends every login. */

export const SESSION_SECONDS = 30 * 24 * 60 * 60;

let cached: { password: string; key: Buffer } | undefined;

function keyFor(password: string): Buffer {
  if (cached?.password !== password) cached = { password, key: scryptSync(password, "pss-admin-session", 32) };
  return cached.key;
}

function sign(expires: string, password: string): string {
  return createHmac("sha256", keyFor(password)).update(expires).digest("base64url");
}

/** Compares without giving away, by the time it takes, how much was right. */
export function same(a: string, b: string): boolean {
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export function makeToken(password: string, now = Date.now()): string {
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, password)}`;
}

export function checkToken(token: string, password: string, now = Date.now()): boolean {
  const [expires = "", signature = ""] = token.split(".");
  return /^\d{1,15}$/.test(expires) && same(signature, sign(expires, password)) && Number(expires) > now;
}

/** When a login began, in milliseconds. Only means something for a token that was checked. */
export function startOf(token: string): number {
  return Number(token.split(".")[0]) - SESSION_SECONDS * 1000;
}
