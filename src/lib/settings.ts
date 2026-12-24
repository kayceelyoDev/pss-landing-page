import { query } from "./database.ts";
import { cleanText, LIMITS } from "./parse-report.ts";

/** What you can change on the settings page. The type of each standard value is also the type of the setting. */
export const STANDARD = {
  noticeOn: false,
  notice: "",
  reportsOpen: true,
  countVisits: true,
  tellReports: true,
  tellPlayers: true,
  tellVersions: true,
  tellLogins: true,
};

export type Settings = typeof STANDARD;

/** Fills in the standard value for everything that is missing or has the wrong type. */
export function parseSettings(values: Record<string, unknown>): Settings {
  const entries = Object.entries(STANDARD).map(([name, standard]) => [name, typeof values[name] === typeof standard ? values[name] : standard]);
  const settings = Object.fromEntries(entries) as Settings;
  return { ...settings, notice: cleanText(settings.notice).replace(/\s+/g, " ").slice(0, LIMITS.notice) };
}

async function readAll(): Promise<Record<string, unknown>> {
  const rows = await query<{ name: string; value: string }>("select name, value from settings");
  return Object.fromEntries(rows.map(({ name, value }) => [name, JSON.parse(value) as unknown]));
}

async function write(values: Record<string, unknown>): Promise<void> {
  await query(
    `insert into settings (name, value) select * from unnest($1::text[], $2::text[])
    on conflict (name) do update set value = excluded.value`,
    [Object.keys(values), Object.values(values).map((value) => JSON.stringify(value))],
  );
}

export async function readSettings(): Promise<Settings> {
  return parseSettings(await readAll());
}

export async function saveSettings(settings: Settings): Promise<void> {
  await write(settings);
}

/** Logins from before this moment (in milliseconds) no longer count. */
export async function loginsCountFrom(): Promise<number> {
  const { loginsFrom } = await readAll();
  return typeof loginsFrom === "number" ? loginsFrom : 0;
}

export async function endLoginsBefore(moment: number): Promise<void> {
  await write({ loginsFrom: moment });
}
