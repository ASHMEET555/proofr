import type { SqlValue } from "node:sqlite";
import { getDb } from "../db/connection";
import type { UserProfile } from "../profile/types";
import { scoreStartup } from "./score";
import type { DiscoverFilters, RankedStartup, StartupRow } from "./types";

function parseTags(value: SqlValue | undefined): string[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (Array.isArray(parsed)) return parsed.filter((t): t is string => typeof t === "string");
  } catch {
    return value.split(/[;,]/).map((t) => t.trim()).filter(Boolean);
  }
  return [];
}

export function loadStartupRows(): StartupRow[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, name, website, industry, description, hq_city, hq_region, hiring_note, tags_json
       FROM startups ORDER BY name ASC`,
    )
    .all() as Array<Record<string, SqlValue>>;
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    website: String(row.website),
    industry: String(row.industry),
    description: String(row.description),
    hqCity: typeof row.hq_city === "string" ? row.hq_city : null,
    hqRegion: typeof row.hq_region === "string" ? row.hq_region : null,
    hiringNote: typeof row.hiring_note === "string" ? row.hiring_note : null,
    tags: parseTags(row.tags_json),
  }));
}

export function rankStartups(profile: UserProfile, filters: DiscoverFilters = {}): RankedStartup[] {
  const q = filters.query?.trim().toLowerCase();
  const minScore = filters.minScore ?? 0;

  let ranked = loadStartupRows().map((startup) => {
    const { score, chips } = scoreStartup(profile, startup);
    return { startup, score, chips };
  });

  if (filters.industry) {
    ranked = ranked.filter((row) => row.startup.industry === filters.industry);
  }
  if (filters.location) {
    const loc = filters.location.trim().toLowerCase();
    ranked = ranked.filter((row) => `${row.startup.hqCity ?? ""} ${row.startup.hqRegion ?? ""}`.toLowerCase().includes(loc));
  }
  if (filters.hiringOnly) {
    ranked = ranked.filter((row) => Boolean(row.startup.hiringNote));
  }
  if (q) {
    ranked = ranked.filter((row) => {
      const hay = `${row.startup.name} ${row.startup.description} ${row.startup.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }
  ranked = ranked.filter((row) => row.score >= minScore);
  ranked.sort((a, b) => b.score - a.score || a.startup.name.localeCompare(b.startup.name));
  return ranked;
}