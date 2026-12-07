import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { canonicalDomain, domainFromWebsite, normalizeFounderName } from "../normalize";
import type { DiscoveredCompany } from "./adapters";
import type { ExtractedFounder } from "./html";

export function slugify(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80); }
export type IngestStats = { discovered: number; newCompanies: number; existingCompanies: number; foundersExtracted: number; verified: number; needsReview: number; duplicatesSkipped: number; failedPages: number };

export function upsertCompany(db: DatabaseSync, c: DiscoveredCompany, sourceId: string, today: string): { id: string; created: boolean } {
  const domain = c.website ? domainFromWebsite(c.website) : null;
  let existing: Record<string, unknown> | undefined;
  if (domain) existing = db.prepare("SELECT id FROM startups WHERE domain = ?").get(domain) as Record<string, unknown> | undefined;
  if (!existing) existing = db.prepare("SELECT id FROM startups WHERE lower(name) = lower(?)").get(c.name) as Record<string, unknown> | undefined;
  if (existing) {
    const id = String(existing.id);
    db.prepare("INSERT OR IGNORE INTO company_sources (startup_id, source_id, source_url, country, batch, collected_on) VALUES (?,?,?,?,?,?)").run(id, sourceId, c.sourceUrl, c.country, c.batch, today);
    return { id, created: false };
  }
  const id = slugify(c.name);
  const website = c.website ?? c.sourceUrl;
  const dom = domain ?? canonicalDomain(new URL(website).hostname);
  db.prepare(`INSERT INTO startups (id,name,website,domain,industry,description,hq_city,hq_region,tags_json,source_url,last_verified) VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    .run(id, c.name, website, dom, c.industry ?? "software", c.description ?? `${c.name} — description pending verification from official website.`, c.location, null, "[]", c.sourceUrl, today);
  db.prepare("INSERT OR IGNORE INTO company_sources (startup_id, source_id, source_url, country, batch, collected_on) VALUES (?,?,?,?,?,?)").run(id, sourceId, c.sourceUrl, c.country, c.batch, today);
  db.prepare("INSERT OR IGNORE INTO evidence (id,entity_type,entity_id,field,url,fact,collected_on,confidence) VALUES (?,?,?,?,?,?,?,?)")
    .run(randomUUID(), "startup", id, "website", c.sourceUrl, `Discovered via ${sourceId}: ${c.name}`, today, "recorded");
  return { id, created: true };
}

export function upsertFounder(db: DatabaseSync, startupId: string, f: ExtractedFounder, sourceUrl: string, today: string, corroborated = false): "created" | "duplicate" {
  const key = normalizeFounderName(f.name);
  const rows = db.prepare("SELECT id, name FROM founders WHERE startup_id = ?").all(startupId) as Array<Record<string, unknown>>;
  if (rows.some((r) => normalizeFounderName(String(r.name)) === key)) return "duplicate";
  const id = `${startupId}-${slugify(f.name)}`;
  db.prepare(`INSERT INTO founders (id,startup_id,name,role,bio,bio_url,profile_url,email,email_type,confidence,verification_status,verification_detail,contact_source_url,last_verified) VALUES (?,?,?,?,?,NULL,NULL,NULL,'none','unknown','unknown',?,?,?)`)
    .run(id, startupId, f.name, f.role, null, `Explicit founder evidence: ${f.evidence}`, sourceUrl, today);
  db.prepare("INSERT OR REPLACE INTO founder_verification (founder_id,status,source_count,updated_at) VALUES (?,?,?,?)")
    .run(id, corroborated ? "corroborated" : "verified", corroborated ? 2 : 1, today);
  for (const field of ["name", "role"] as const) {
    db.prepare("INSERT OR IGNORE INTO evidence (id,entity_type,entity_id,field,url,fact,collected_on,confidence) VALUES (?,?,?,?,?,?,?,?)")
      .run(`${id}-${field}-${sourceUrl.length}`, "founder", id, field, sourceUrl, f.evidence, today, corroborated ? "corroborated" : "verified");
  }
  return "created";
}
