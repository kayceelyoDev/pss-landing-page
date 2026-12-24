import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin";
import { toCsv } from "@/lib/csv";
import { platforms, priorities, statuses } from "@/lib/parse-report";
import { filterOf, readAddress } from "@/lib/report-address";
import { allReports } from "@/lib/reports";

/** The listed reports as a table for Excel or Google Sheets. */
export async function GET(request: NextRequest): Promise<Response> {
  if (!(await isAdmin())) return new Response("Not found", { status: 404 });
  const reports = await allReports(filterOf(readAddress(Object.fromEntries(request.nextUrl.searchParams))));
  const head = ["Number", "Sent (Philippines)", "Status", "Priority", "Platform", "Version", "What went wrong", "Before it happened", "Ship", "Device", "Email", "My note"];
  const rows = reports.map((report) => [
    String(report.id),
    // Sweden writes dates as 2026-12-24 09:30, which every spreadsheet understands.
    report.createdAt.toLocaleString("sv-SE", { timeZone: "Asia/Manila", dateStyle: "short", timeStyle: "short" }),
    statuses[report.status],
    priorities[report.priority],
    platforms[report.platform],
    report.version,
    report.what,
    report.doing,
    report.ship,
    report.device,
    report.email,
    report.note,
  ]);
  return new Response(toCsv([head, ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pss-bug-reports.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
