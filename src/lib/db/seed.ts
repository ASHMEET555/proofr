import type { DatabaseSync } from "node:sqlite";
import { resolveFromRoot } from "../config";
import type {
  DomainNormalization,
  EvidenceRecord,
  FounderRecord,
  StartupRecord,
} from "../ingest/types";
import { loadDataset } from "../ingest/validate";
import { applySchema, countRows, openDatabase, withTransaction } from "./connection";

export type SeedMode = "seed" | "reset";

export type SeedResult = {
  startups: number;
  founders: number;
  evidence: number;
  normalizations: DomainNormalization[];
};

export function seedDataset(options: {
  dataDir: string;
  databasePath: string;
  mode: SeedMode;
}): SeedResult {
  const loaded = loadDataset(resolveFromRoot(options.dataDir));
  const db = openDatabase(options.databasePath);
  try {
    applySchema(db);
    withTransaction(db, () => {
      if (options.mode === "reset") {
        db.exec("DELETE FROM outreach");
        db.exec("DELETE FROM profile_facts");
        db.exec("DELETE FROM profile");
        db.exec("DELETE FROM evidence");
        db.exec("DELETE FROM founders");
        db.exec("DELETE FROM startups");
      }
      replaceDirectory(db, loaded.startups, loaded.founders, loaded.evidence);
    });
    return {
      startups: countRows(db, "startups"),
      founders: countRows(db, "founders"),
      evidence: countRows(db, "evidence"),
      normalizations: loaded.normalizations,
    };
  } finally {
    db.close();
  }
}

function replaceDirectory(
  db: DatabaseSync,
  startups: StartupRecord[],
  founders: FounderRecord[],
  evidence: EvidenceRecord[],
): void {
  deleteWhereNotIn(
    db,
    "outreach",
    "founder_id",
    founders.map((founder) => founder.id),
  );
  deleteWhereNotIn(
    db,
    "founders",
    "id",
    founders.map((founder) => founder.id),
  );
  deleteWhereNotIn(
    db,
    "startups",
    "id",
    startups.map((startup) => startup.id),
  );
  db.exec("UPDATE startups SET domain = 'seed-tmp:' || id");
  db.exec("DELETE FROM evidence");

  const upsertStartup = db.prepare(`
    INSERT INTO startups (
      id, name, website, domain, industry, description, hq_city, hq_region,
      founded_year, stage, employee_count, funding_note, careers_url,
      hiring_note, hiring_source_url, tags_json, source_url, last_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      website = excluded.website,
      domain = excluded.domain,
      industry = excluded.industry,
      description = excluded.description,
      hq_city = excluded.hq_city,
      hq_region = excluded.hq_region,
      founded_year = excluded.founded_year,
      stage = excluded.stage,
      employee_count = excluded.employee_count,
      funding_note = excluded.funding_note,
      careers_url = excluded.careers_url,
      hiring_note = excluded.hiring_note,
      hiring_source_url = excluded.hiring_source_url,
      tags_json = excluded.tags_json,
      source_url = excluded.source_url,
      last_verified = excluded.last_verified
  `);

  for (const startup of startups) {
    upsertStartup.run(
      startup.id,
      startup.name,
      startup.website,
      startup.domain,
      startup.industry,
      startup.description,
      startup.hqCity,
      startup.hqRegion,
      startup.foundedYear,
      startup.stage,
      startup.employeeCount,
      startup.fundingNote,
      startup.careersUrl,
      startup.hiringNote,
      startup.hiringSourceUrl,
      JSON.stringify(startup.tags),
      startup.sourceUrl,
      startup.lastVerified,
    );
  }

  const upsertFounder = db.prepare(`
    INSERT INTO founders (
      id, startup_id, name, role, bio, bio_url, profile_url, email, email_type,
      confidence, verification_status, verification_detail, contact_source_url,
      last_verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      startup_id = excluded.startup_id,
      name = excluded.name,
      role = excluded.role,
      bio = excluded.bio,
      bio_url = excluded.bio_url,
      profile_url = excluded.profile_url,
      email = excluded.email,
      email_type = excluded.email_type,
      confidence = excluded.confidence,
      verification_status = excluded.verification_status,
      verification_detail = excluded.verification_detail,
      contact_source_url = excluded.contact_source_url,
      last_verified = excluded.last_verified
  `);

  for (const founder of founders) {
    upsertFounder.run(
      founder.id,
      founder.startupId,
      founder.name,
      founder.role,
      founder.bio,
      founder.bioUrl,
      founder.profileUrl,
      founder.email,
      founder.emailType,
      founder.confidence,
      founder.verificationStatus,
      founder.verificationDetail,
      founder.contactSourceUrl,
      founder.lastVerified,
    );
  }

  const insertEvidence = db.prepare(`
    INSERT INTO evidence (
      id, entity_type, entity_id, field, url, fact, collected_on, confidence
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of evidence) {
    insertEvidence.run(
      item.id,
      item.entityType,
      item.entityId,
      item.field,
      item.url,
      item.fact,
      item.collectedOn,
      item.confidence,
    );
  }
}

function deleteWhereNotIn(
  db: DatabaseSync,
  table: "outreach" | "founders" | "startups",
  column: "id" | "founder_id",
  ids: string[],
): void {
  if (ids.length === 0) {
    db.exec(`DELETE FROM ${table}`);
    return;
  }
  const marks = ids.map(() => "?").join(", ");
  db.prepare(`DELETE FROM ${table} WHERE ${column} NOT IN (${marks})`).run(...ids);
}
