import type { SqlValue } from "node:sqlite";
import { getDb } from "../db/connection";
import type { EvidenceRecord, FounderRecord, StartupRecord } from "./types";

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

function mapFounder(row: Record<string, SqlValue>): FounderRecord {
  return {
    id: String(row.id),
    startupId: String(row.startup_id),
    name: String(row.name),
    role: String(row.role),
    bio: typeof row.bio === "string" ? row.bio : null,
    bioUrl: typeof row.bio_url === "string" ? row.bio_url : null,
    profileUrl: typeof row.profile_url === "string" ? row.profile_url : null,
    email: typeof row.email === "string" ? row.email : null,
    emailType: typeof row.email_type === "string" ? row.email_type : null,
    confidence: typeof row.confidence === "string" ? row.confidence : null,
    verificationStatus:
      typeof row.verification_status === "string" ? row.verification_status : null,
    verificationDetail:
      typeof row.verification_detail === "string" ? row.verification_detail : null,
    contactSourceUrl: typeof row.contact_source_url === "string" ? row.contact_source_url : null,
    lastVerified: typeof row.last_verified === "string" ? row.last_verified : null,
  };
}

function mapStartup(row: Record<string, SqlValue>): StartupRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    website: String(row.website),
    domain: String(row.domain),
    industry: String(row.industry),
    description: String(row.description),
    hqCity: typeof row.hq_city === "string" ? row.hq_city : null,
    hqRegion: typeof row.hq_region === "string" ? row.hq_region : null,
    foundedYear: typeof row.founded_year === "number" ? row.founded_year : null,
    stage: typeof row.stage === "string" ? row.stage : null,
    employeeCount: typeof row.employee_count === "number" ? row.employee_count : null,
    fundingNote: typeof row.funding_note === "string" ? row.funding_note : null,
    careersUrl: typeof row.careers_url === "string" ? row.careers_url : null,
    hiringNote: typeof row.hiring_note === "string" ? row.hiring_note : null,
    hiringSourceUrl: typeof row.hiring_source_url === "string" ? row.hiring_source_url : null,
    tags: parseTags(row.tags_json),
    sourceUrl: String(row.source_url),
    lastVerified: String(row.last_verified),
  };
}

export function getFounderById(id: string): FounderRecord | null {
  const row = getDb().prepare("SELECT * FROM founders WHERE id = ?").get(id) as
    | Record<string, SqlValue>
    | undefined;
  return row ? mapFounder(row) : null;
}

export function getStartupById(id: string): StartupRecord | null {
  const row = getDb().prepare("SELECT * FROM startups WHERE id = ?").get(id) as
    | Record<string, SqlValue>
    | undefined;
  return row ? mapStartup(row) : null;
}

export function getFoundersByStartup(startupId: string): FounderRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM founders WHERE startup_id = ? ORDER BY name ASC")
    .all(startupId) as Array<Record<string, SqlValue>>;
  return rows.map(mapFounder);
}

export function getEvidenceForEntity(
  entityType: "startup" | "founder",
  entityId: string,
): EvidenceRecord[] {
  const rows = getDb()
    .prepare(
      `SELECT id, entity_type, entity_id, field, url, fact, collected_on, confidence
       FROM evidence WHERE entity_type = ? AND entity_id = ? ORDER BY field ASC`,
    )
    .all(entityType, entityId) as Array<Record<string, SqlValue>>;
  return rows.map((row) => ({
    id: String(row.id),
    entityType: entityType,
    entityId: String(row.entity_id),
    field: String(row.field),
    url: String(row.url),
    fact: String(row.fact),
    collectedOn: String(row.collected_on),
    confidence: String(row.confidence),
  }));
}

export function listAllFounders(): FounderRecord[] {
  const rows = getDb()
    .prepare("SELECT * FROM founders ORDER BY startup_id ASC, name ASC")
    .all() as Array<Record<string, SqlValue>>;
  return rows.map(mapFounder);
}

export function getFounderBundle(id: string): {
  founder: FounderRecord;
  startup: StartupRecord;
  founderEvidence: EvidenceRecord[];
  startupEvidence: EvidenceRecord[];
} | null {
  const founder = getFounderById(id);
  if (!founder) return null;
  const startup = getStartupById(founder.startupId);
  if (!startup) return null;
  return {
    founder,
    startup,
    founderEvidence: getEvidenceForEntity("founder", founder.id),
    startupEvidence: getEvidenceForEntity("startup", startup.id),
  };
}