import type { OutreachRecord } from "./repository";

export const OUTREACH_STORAGE_KEY = "aagaz_outreach_v1";

export function loadStoredOutreach(): OutreachRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(OUTREACH_STORAGE_KEY) ?? "[]") as OutreachRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistOutreachRecord(record: OutreachRecord): void {
  if (typeof window === "undefined") return;
  const next = [record, ...loadStoredOutreach().filter((row) => row.id !== record.id)].slice(0, 8);
  window.localStorage.setItem(OUTREACH_STORAGE_KEY, JSON.stringify(next));
}