import { normalizeFounderName } from "./normalize";
import type { ValidationIssue } from "./types";

export function findDuplicateDomains(
  rows: Array<{ row: number; domain: string }>,
): ValidationIssue[] {
  const seen = new Map<string, number>();
  const issues: ValidationIssue[] = [];
  for (const row of rows) {
    const first = seen.get(row.domain);
    if (first !== undefined) {
      issues.push({
        file: "startups.csv",
        row: row.row,
        message: `duplicate domain ${row.domain} (also on row ${first})`,
      });
    } else {
      seen.set(row.domain, row.row);
    }
  }
  return issues;
}

export function findDuplicateFounders(
  rows: Array<{ row: number; startupId: string; name: string }>,
): ValidationIssue[] {
  const seen = new Map<string, number>();
  const issues: ValidationIssue[] = [];
  for (const row of rows) {
    const key = `${row.startupId}\0${normalizeFounderName(row.name)}`;
    const first = seen.get(key);
    if (first !== undefined) {
      issues.push({
        file: "founders.csv",
        row: row.row,
        message: `duplicate founder ${normalizeFounderName(row.name)} (also on row ${first})`,
      });
    } else {
      seen.set(key, row.row);
    }
  }
  return issues;
}

export function findDuplicateIds(
  file: string,
  rows: Array<{ row: number; id: string }>,
): ValidationIssue[] {
  const seen = new Map<string, number>();
  const issues: ValidationIssue[] = [];
  for (const row of rows) {
    const first = seen.get(row.id);
    if (first !== undefined) {
      issues.push({
        file,
        row: row.row,
        message: `duplicate id ${row.id} (also on row ${first})`,
      });
    } else {
      seen.set(row.id, row.row);
    }
  }
  return issues;
}
