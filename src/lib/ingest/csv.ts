import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";

export type CsvRow = {
  row: number;
  values: Record<string, string>;
};

type InfoRecord = {
  record: Record<string, string | undefined>;
  info: { lines: number };
};

export function readCsv(filePath: string): { headers: string[]; rows: CsvRow[] } {
  const text = readFileSync(filePath, "utf8");
  if (text.trim().length === 0) {
    return { headers: [], rows: [] };
  }

  const headerLine = text.split(/\r?\n/).find((line) => line.trim().length > 0) ?? "";
  const headerRows = parse(headerLine, { bom: true, relax_column_count: false }) as string[][];
  const headers = (headerRows[0] ?? []).map((header) => header.trim());

  const parsed = parse(text, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    trim: true,
    info: true,
    relax_column_count: false,
  }) as InfoRecord[];

  const rows = parsed.map((entry) => {
    const values: Record<string, string> = {};
    for (const header of headers) {
      const cell = entry.record[header];
      values[header] = typeof cell === "string" ? cell.trim() : "";
    }
    return { row: entry.info.lines, values };
  });

  return { headers, rows };
}

export function csvPath(directory: string, name: string): string {
  return path.join(directory, name);
}
