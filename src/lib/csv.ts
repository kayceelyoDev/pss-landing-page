/** One table for Excel or Google Sheets. */
export function toCsv(rows: string[][]): string {
  // The mark at the start tells Excel that letters such as ñ are written in UTF-8.
  return "\ufeff" + rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}

/** Players write these words, and a spreadsheet would run a text that starts like a formula. The ' stops that. */
function cell(text: string): string {
  const safe = /^[\s]*[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}
