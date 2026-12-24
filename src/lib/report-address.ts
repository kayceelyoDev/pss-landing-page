import { cleanText, isPlatform, isStatus, sorts, type Sort, type Status } from "./parse-report.ts";
import type { ReportFilter } from "./reports.ts";

/** What the address of the reports page says: which reports to list, and which one is open. */
export type ReportAddress = {
  status: Status | "all";
  platform?: string;
  version?: string;
  q?: string;
  sort?: string;
  page?: string;
  report?: string;
};

export function readAddress(params: Record<string, string | string[] | undefined>): ReportAddress {
  const one = (name: string) => cleanText(params[name]) || undefined;
  const status = one("status");
  return {
    status: status === "all" || isStatus(status) ? status : "new",
    platform: one("platform"),
    version: one("version"),
    q: one("q"),
    sort: one("sort"),
    page: one("page"),
    report: one("report"),
  };
}

export function writeAddress(to: ReportAddress, path = "/admin/reports"): string {
  const filled = Object.entries(to).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return `${path}?${new URLSearchParams(filled)}`;
}

export function filterOf(address: ReportAddress): ReportFilter {
  return {
    status: address.status === "all" ? undefined : address.status,
    platform: isPlatform(address.platform) ? address.platform : undefined,
    version: address.version,
    search: address.q,
    sort: isSort(address.sort) ? address.sort : undefined,
  };
}

function isSort(value: string | undefined): value is Sort {
  return value !== undefined && Object.hasOwn(sorts, value);
}

/** Whole numbers the database can hold; anything else counts as not given. */
export function toNumber(text: string | undefined): number | undefined {
  return text && /^[1-9]\d{0,6}$/.test(text) ? Number(text) : undefined;
}
