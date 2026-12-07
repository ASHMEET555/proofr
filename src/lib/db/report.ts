import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  CONFIDENCE_VALUES,
  EMAIL_TYPES,
  type Confidence,
  type EmailType,
} from "../ingest/constants";
import { applySchema, numberValue, openDatabase, resolveDatabasePath } from "./connection";

export type QualityReport = {
  generatedAt: string;
  databasePath: string;
  startups: number;
  founders: number;
  websites: number;
  evidenceRows: number;
  confidence: Record<Confidence | "missing", number>;
  emailType: Record<EmailType | "missing", number>;
  startupsWithRequiredEvidence: number;
  foundersWithRequiredEvidence: number;
  startupEvidenceCoveragePercent: number;
  founderEvidenceCoveragePercent: number;
};

export function collectQualityReport(databasePath: string): QualityReport {
  const resolved = resolveDatabasePath(databasePath);
  const db = openDatabase(resolved);
  try {
    applySchema(db);
    const startups = scalar(db, "SELECT COUNT(*) AS n FROM startups");
    const founders = scalar(db, "SELECT COUNT(*) AS n FROM founders");
    const websites = scalar(
      db,
      "SELECT COUNT(*) AS n FROM startups WHERE website IS NOT NULL AND trim(website) != ''",
    );
    const evidenceRows = scalar(db, "SELECT COUNT(*) AS n FROM evidence");
    const startupsWithRequiredEvidence = scalar(
      db,
      `SELECT COUNT(*) AS n FROM startups s
       WHERE EXISTS (
         SELECT 1 FROM evidence e
         WHERE e.entity_type = 'startup' AND e.entity_id = s.id AND e.field = 'website'
       )
       AND EXISTS (
         SELECT 1 FROM evidence e
         WHERE e.entity_type = 'startup' AND e.entity_id = s.id AND e.field = 'description'
       )`,
    );
    const foundersWithRequiredEvidence = scalar(
      db,
      `SELECT COUNT(*) AS n FROM founders f
       WHERE EXISTS (
         SELECT 1 FROM evidence e
         WHERE e.entity_type = 'founder' AND e.entity_id = f.id AND e.field = 'name'
       )
       AND EXISTS (
         SELECT 1 FROM evidence e
         WHERE e.entity_type = 'founder' AND e.entity_id = f.id AND e.field = 'role'
       )`,
    );

    return {
      generatedAt: new Date().toISOString(),
      databasePath: portablePath(resolved),
      startups,
      founders,
      websites,
      evidenceRows,
      confidence: grouped(
        db,
        "SELECT confidence AS key, COUNT(*) AS n FROM founders GROUP BY confidence",
        CONFIDENCE_VALUES,
      ),
      emailType: grouped(
        db,
        "SELECT email_type AS key, COUNT(*) AS n FROM founders GROUP BY email_type",
        EMAIL_TYPES,
      ),
      startupsWithRequiredEvidence,
      foundersWithRequiredEvidence,
      startupEvidenceCoveragePercent: percent(startupsWithRequiredEvidence, startups),
      founderEvidenceCoveragePercent: percent(foundersWithRequiredEvidence, founders),
    };
  } finally {
    db.close();
  }
}

export type ExtendedQuality = {
  verified: number; corroborated: number; unverified: number; needsReview: number;
  foundersWithEvidence: number; foundersWithDescription: number; foundersWithIndustry: number;
  duplicateCompanies: number; duplicateFounders: number; sourceCounts: Record<string, number>;
  lastIngestion: string | null; failedPagesLastRun: number | null;
};
export function extendedQuality(databasePath: string): ExtendedQuality {
  const db = openDatabase(resolveDatabasePath(databasePath));
  try {
    applySchema(db);
    const one = (sql: string) => scalar(db, sql);
    const status = (s: string) => one(`SELECT COUNT(*) AS n FROM founder_verification WHERE status = '${s}'`);
    const sourceCounts: Record<string, number> = {};
    try { for (const r of db.prepare("SELECT source_id AS k, COUNT(*) AS n FROM company_sources GROUP BY source_id").all()) sourceCounts[String(r.k)] = numberValue(r.n); } catch { /* table may be empty */ }
    let lastIngestion: string | null = null; let failedPagesLastRun: number | null = null;
    try { const r = db.prepare("SELECT finished_at, stats_json FROM ingestion_runs ORDER BY started_at DESC LIMIT 1").get(); if (r) { lastIngestion = typeof r.finished_at === "string" ? r.finished_at : null; const s = JSON.parse(String(r.stats_json || "{}")) as { failedPages?: number }; failedPagesLastRun = s.failedPages ?? null; } } catch { /* no runs */ }
    return {
      verified: status("verified"), corroborated: status("corroborated"), unverified: status("unverified"), needsReview: status("needs_review"),
      foundersWithEvidence: one("SELECT COUNT(DISTINCT entity_id) AS n FROM evidence WHERE entity_type='founder'"),
      foundersWithDescription: one("SELECT COUNT(*) AS n FROM founders f JOIN startups s ON s.id=f.startup_id WHERE length(trim(s.description))>=40"),
      foundersWithIndustry: one("SELECT COUNT(*) AS n FROM founders f JOIN startups s ON s.id=f.startup_id WHERE trim(s.industry)!=''"),
      duplicateCompanies: one("SELECT COUNT(*) AS n FROM (SELECT domain FROM startups GROUP BY domain HAVING COUNT(*)>1)"),
      duplicateFounders: one("SELECT COUNT(*) AS n FROM (SELECT startup_id, lower(name) FROM founders GROUP BY startup_id, lower(name) HAVING COUNT(*)>1)"),
      sourceCounts, lastIngestion, failedPagesLastRun,
    };
  } finally { db.close(); }
}

export function writeQualityReport(
  databasePath: string,
  outputPath = "data/quality_report.json",
): QualityReport {
  const report = collectQualityReport(databasePath);
  const resolved = resolveDatabasePath(outputPath);
  mkdirSync(path.dirname(resolved), { recursive: true });
  writeFileSync(resolved, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  return report;
}

function scalar(db: ReturnType<typeof openDatabase>, sql: string): number {
  return numberValue(db.prepare(sql).get()?.n);
}

function grouped<T extends string>(
  db: ReturnType<typeof openDatabase>,
  sql: string,
  keys: readonly T[],
): Record<T | "missing", number> {
  const counts = Object.fromEntries(keys.map((key) => [key, 0])) as Record<
    T | "missing",
    number
  >;
  counts.missing = 0;
  for (const row of db.prepare(sql).all()) {
    const key = row.key;
    const count = numberValue(row.n);
    if (typeof key === "string" && key in counts) {
      counts[key as T] = count;
    } else if (key === null) {
      counts.missing += count;
    }
  }
  return counts;
}

function portablePath(resolved: string): string {
  const relative = path.relative(process.cwd(), resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return resolved;
  return relative.split(path.sep).join("/");
}

function percent(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 1000) / 10;
}
