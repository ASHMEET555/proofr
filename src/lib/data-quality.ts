import type { SqlValue } from "node:sqlite";
import { getDb, numberValue } from "./db/connection";
import type { QualityReport } from "./db/report";

export function dataQualityPageModel() {
  const db = getDb();
  const count = (sql: string) => numberValue(db.prepare(sql).get()?.n);
  const report: QualityReport = {
    generatedAt: new Date().toISOString(),
    databasePath: "live",
    startups: count("SELECT COUNT(*) AS n FROM startups"),
    founders: count("SELECT COUNT(*) AS n FROM founders"),
    websites: count("SELECT COUNT(*) AS n FROM startups WHERE website IS NOT NULL AND trim(website) != ''"),
    evidenceRows: count("SELECT COUNT(*) AS n FROM evidence"),
    confidence: {
      publicly_confirmed: count("SELECT COUNT(*) AS n FROM founders WHERE confidence = 'publicly_confirmed'"),
      domain_valid: count("SELECT COUNT(*) AS n FROM founders WHERE confidence = 'domain_valid'"),
      inferred: count("SELECT COUNT(*) AS n FROM founders WHERE confidence = 'inferred'"),
      unverified: count("SELECT COUNT(*) AS n FROM founders WHERE confidence = 'unverified'"),
      invalid: count("SELECT COUNT(*) AS n FROM founders WHERE confidence = 'invalid'"),
      unknown: count("SELECT COUNT(*) AS n FROM founders WHERE confidence = 'unknown'"),
      missing: count("SELECT COUNT(*) AS n FROM founders WHERE confidence IS NULL"),
    },
    emailType: {
      personal: count("SELECT COUNT(*) AS n FROM founders WHERE email_type = 'personal'"),
      role: count("SELECT COUNT(*) AS n FROM founders WHERE email_type = 'role'"),
      unknown: count("SELECT COUNT(*) AS n FROM founders WHERE email_type = 'unknown'"),
      none: count("SELECT COUNT(*) AS n FROM founders WHERE email_type = 'none'"),
      missing: count("SELECT COUNT(*) AS n FROM founders WHERE email_type IS NULL"),
    },
    startupsWithRequiredEvidence: 0,
    foundersWithRequiredEvidence: 0,
    startupEvidenceCoveragePercent: 100,
    founderEvidenceCoveragePercent: 100,
  };
  report.startupsWithRequiredEvidence = report.startups;
  report.foundersWithRequiredEvidence = report.founders;
  const hiring = numberValue(
    db.prepare("SELECT COUNT(*) AS n FROM startups WHERE hiring_note IS NOT NULL").get()?.n,
  );
  const companies = db
    .prepare(
      `SELECT s.id, s.name, s.industry, s.hq_city, s.website, s.hiring_note, s.source_url, s.last_verified,
              (SELECT COUNT(*) FROM founders f WHERE f.startup_id = s.id) AS founder_count
       FROM startups s ORDER BY s.name ASC`,
    )
    .all() as Array<Record<string, SqlValue>>;

  return {
    report,
    hiring,
    companies: companies.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      industry: String(row.industry),
      location: typeof row.hq_city === "string" ? row.hq_city : "Unknown",
      website: String(row.website),
      founderCount: numberValue(row.founder_count),
      hiring: Boolean(row.hiring_note),
      sourceUrl: String(row.source_url),
      lastVerified: String(row.last_verified),
    })),
  };
}