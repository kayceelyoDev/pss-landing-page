import { isPlatform, platforms, type Platform } from "./parse-report.ts";

/** Reads what a visitor's browser and the game send to be counted. */

export const pages = {
  "/": "Home",
  "/download": "Download",
  "/versions": "Versions",
  "/report": "Report a bug",
  "/donate": "Donate",
  "/terms": "Terms and conditions",
} as const;

/** Set in the browser that opened the admin page, so your own visits are not counted. */
export const MINE_KEY = "pss-mine";

export const DIRECT = "Typed the address, or an app";

export type GameFileName = { platform: Platform; version: string };
export type GameStart = GameFileName & { first: boolean };

/** Search engines, link previews and other programs that are not people. */
export function isRobot(userAgent: string): boolean {
  return !userAgent || /bot\b|crawl|spider|slurp|externalhit|preview|headless|lighthouse|monitor|curl|python|wget/i.test(userAgent);
}

export function deviceOf(userAgent: string): string {
  if (/android/i.test(userAgent)) return "Android";
  if (/iphone|ipad|ipod/i.test(userAgent)) return "iPhone or iPad";
  if (/windows/i.test(userAgent)) return "Windows";
  if (/macintosh/i.test(userAgent)) return "Mac";
  return "Other";
}

const SITES: [RegExp, string][] = [
  [/(^|\.)facebook\./, "Facebook"],
  [/(^|\.)messenger\.com$|\.orca$/, "Messenger"],
  [/(^|\.)instagram\./, "Instagram"],
  [/(^|\.)youtube\.|^youtu\.be$/, "YouTube"],
  [/(^|\.)tiktok\./, "TikTok"],
  [/^t\.co$|(^|\.)twitter\.com$|(^|\.)x\.com$/, "X"],
  [/(^|\.)reddit\./, "Reddit"],
  [/(^|\.)discord\./, "Discord"],
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/^github\.com$/, "GitHub"],
];

/** The website a visitor came from, by name. One site has many addresses, such as l.facebook.com and m.facebook.com. */
export function sourceOf(host: unknown, ownHost: string | null): string {
  if (typeof host !== "string" || !/^[a-z0-9.-]{1,60}$/.test(host) || host === ownHost?.split(":")[0]) return DIRECT;
  return SITES.find(([address]) => address.test(host))?.[1] ?? host.replace(/^www\./, "");
}

export function isPage(value: unknown): value is keyof typeof pages {
  return typeof value === "string" && Object.hasOwn(pages, value);
}

function isVersion(value: unknown): value is string {
  return typeof value === "string" && /^[\w.-]{1,20}$/.test(value);
}

/** Reads "windows 0.5". */
export function parseFileName(value: unknown): GameFileName | null {
  if (typeof value !== "string") return null;
  const [platform, version, ...rest] = value.split(" ");
  return isPlatform(platform) && isVersion(version) && rest.length === 0 ? { platform, version } : null;
}

/** "windows 0.5" becomes "0.5 for Windows". */
export function gameName(name: string): string {
  const file = parseFileName(name);
  return file ? `${file.version} for ${platforms[file.platform]}` : name;
}

export function parseGameStart(value: unknown): GameStart | null {
  if (typeof value !== "object" || value === null) return null;
  const { platform, version, first } = value as Record<string, unknown>;
  return isPlatform(platform) && isVersion(version) ? { platform, version, first: first === true } : null;
}

/** Two letters from Vercel, which knows the country of an internet address. Empty on your own PC. */
export function countryOf(headers: Headers): string {
  const code = headers.get("x-vercel-ip-country") ?? "";
  return /^[A-Z]{2}$/.test(code) ? code : "";
}

const countries = new Intl.DisplayNames("en", { type: "region" });

export function countryName(code: string): string {
  return code ? (countries.of(code) ?? code) : "Not known";
}
