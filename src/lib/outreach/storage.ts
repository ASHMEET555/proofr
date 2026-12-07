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
  const prev = loadStoredOutreach().find((row) => row.id === record.id);
  const merged: StoredOutreach = {
    ...prev,
    ...record,
    founderName: record.founderName ?? prev?.founderName,
    companyName: record.companyName ?? prev?.companyName,
    matchScore: record.matchScore ?? prev?.matchScore,
  };
  const next = [merged, ...loadStoredOutreach().filter((row) => row.id !== record.id)].slice(0, 8);
  window.localStorage.setItem(OUTREACH_STORAGE_KEY, JSON.stringify(next));
}