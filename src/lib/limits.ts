import { createHmac } from "node:crypto";
import { query } from "./database.ts";

/**
 * Many phones in the Philippines share one internet address, so the limit for one address is not tight.
 * The limit for everyone keeps a flood from filling the free database.
 */
const REPORTS_PER_ADDRESS_PER_HOUR = 20;
const REPORTS_PER_DAY = 200;
const RECEIPTS_PER_ADDRESS_PER_HOUR = 10;
const RECEIPTS_PER_DAY = 100;
export const WRONG_PASSWORDS_PER_HOUR = 10;
const GAMES_PER_ADDRESS_PER_HOUR = 100;

/** A scrambled form of the visitor's internet address, so the address itself is never stored. */
export function visitorId(headers: Headers): string {
  const address = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  // One home gets a whole block of IPv6 addresses; its first four groups name the block.
  const place = address.includes(":") ? address.split(":").slice(0, 4).join(":") : address;
  const secret = process.env.ADMIN_PASSWORD || process.env.DATABASE_URL || "local";
  return createHmac("sha256", secret).update(place).digest("hex").slice(0, 32);
}

/** Counts this report and tells if it may be sent. */
export async function mayReport(who: string): Promise<boolean> {
  const { mine, all } = await count("report", who);
  return mine <= REPORTS_PER_ADDRESS_PER_HOUR && all <= REPORTS_PER_DAY;
}

/** Counts this donation receipt and tells if it may be sent. */
export async function maySendReceipt(who: string): Promise<boolean> {
  const { mine, all } = await count("receipt", who);
  return mine <= RECEIPTS_PER_ADDRESS_PER_HOUR && all <= RECEIPTS_PER_DAY;
}

/** Counts this login before the password is looked at, so many tries at once do not slip through. */
export async function mayLogIn(who: string): Promise<boolean> {
  return (await count("login", who)).mine <= WRONG_PASSWORDS_PER_HOUR;
}

/** Keeps one address from making up thousands of players. */
export async function mayCountGame(who: string): Promise<boolean> {
  return (await count("game", who)).mine <= GAMES_PER_ADDRESS_PER_HOUR;
}

export async function forgetLogins(who: string): Promise<void> {
  await query("delete from attempts where kind = 'login' and who = $1", [who]);
}

/** Tries including this one: from this visitor in the last hour, and from everyone in the last day. */
async function count(kind: "report" | "receipt" | "login" | "game", who: string): Promise<{ mine: number; all: number }> {
  await query("delete from attempts where at < now() - interval '1 day'");
  await query("insert into attempts (kind, who) values ($1, $2)", [kind, who]);
  const rows = await query<{ mine: number; all: number }>(
    `select count(*) filter (where who = $2 and at > now() - interval '1 hour')::integer as mine,
      count(*)::integer as "all"
    from attempts where kind = $1`,
    [kind, who],
  );
  return rows[0] ?? { mine: Infinity, all: Infinity };
}
