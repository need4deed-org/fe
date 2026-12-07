import { CSV_UTF8_BOM, toCsvCell } from "need4deed-sdk";

const REVOKE_DELAY_MS = 1000;

const quote = (cell: string) => (/["\r\n,]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell);

export function toCsvText(rows: string[][]): string {
  return CSV_UTF8_BOM + rows.map((row) => row.map((cell) => quote(toCsvCell(cell))).join(",")).join("\r\n");
}

export function saveFile(data: Blob, filename: string): void {
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
