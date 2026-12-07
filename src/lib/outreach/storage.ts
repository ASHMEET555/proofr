import type { OutreachRecord } from "./repository";

export const OUTREACH_STORAGE_KEY = "aagaz_outreach_v1";

export type StoredOutreach = OutreachRecord & {
  founderName?: string;
  companyName?: string;
  matchScore?: number;
};

export function loadStoredOutreach(): StoredOutreach[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(OUTREACH_STORAGE_KEY) ?? "[]") as StoredOutreach[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistOutreachRecord(record: StoredOutreach): void {
  if (typeof window === "undefined") return;
  const next = [record, ...loadStoredOutreach().filter((row) => row.id !== record.id)].slice(0, 8);
  window.localStorage.setItem(OUTREACH_STORAGE_KEY, JSON.stringify(next));
}