import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { canonicalDomain, domainFromWebsite, normalizeFounderName } from "../../src/lib/ingest/normalize";
import { closeDbForTests, getDb, openDatabase, withTransaction } from "../../src/lib/db/connection";
import { collectQualityReport } from "../../src/lib/db/report";
import { seedDataset } from "../../src/lib/db/seed";

const validDir = path.resolve("tests/fixtures/valid");
const temps: string[] = [];

afterEach(() => {
  closeDbForTests();
  for (const dir of temps.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function tempDb(): { dir: string; file: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "aagaz-"));
  temps.push(dir);
  return { dir, file: path.join(dir, "app.db") };
}

function fixture(name: string): string {
  return path.resolve("tests/fixtures", name);
}

describe("database connection", () => {
  it("runs SELECT 1 and enables foreign keys", () => {
    const { file } = tempDb();
    process.env.DATABASE_PATH = file;
    closeDbForTests();
    const db = getDb();
    expect(db.prepare("SELECT 1 AS ok").get()).toEqual({ ok: 1 });
    expect(db.prepare("PRAGMA foreign_keys").get()).toEqual({ foreign_keys: 1 });
    expect(() =>
      db
        .prepare(
          "INSERT INTO founders (id, startup_id, name, role) VALUES ('x', 'missing', 'A', 'B')",
        )
        .run(),
    ).toThrow();
  });
});

describe("normalization", () => {
  it("strips www and lowercases a website host", () => {
    expect(domainFromWebsite("https://www.Example.com/about")).toBe("example.com");
    expect(canonicalDomain("WWW.Example.com.")).toBe("example.com");
  });

  it("treats honorifics and repeated spaces as the same founder name", () => {
    expect(normalizeFounderName("Jane  Doe")).toBe("jane doe");
    expect(normalizeFounderName("Dr Jane Doe")).toBe("jane doe");
    expect(normalizeFounderName("Dr. Jane Doe")).toBe(normalizeFounderName("Jane Doe"));
  });
});

describe("seed pipeline", () => {
  it("loads two companies and three founders", () => {
    const { file } = tempDb();
    const result = seedDataset({ dataDir: validDir, databasePath: file, mode: "reset" });
    expect(result).toMatchObject({ startups: 2, founders: 3, evidence: 10 });
    expect(result.normalizations).toEqual([
      {
        file: "startups.csv",
        row: 3,
        id: "northwind",
        from: "www.Northwind.example",
        to: "northwind.example",
      },
    ]);

    const db = openDatabase(file);
    try {
      const nila = db.prepare("SELECT description, tags_json, hq_city FROM startups WHERE id = ?").get("nila");
      expect(nila).toMatchObject({
        description: "Tools, for students",
        tags_json: '["TypeScript","React"]',
        hq_city: "Bengaluru",
      });
      const north = db
        .prepare(
          "SELECT domain, hq_city, founded_year, email FROM startups s LEFT JOIN founders f ON f.startup_id = s.id WHERE s.id = ?",
        )
        .get("northwind") as { domain: string; hq_city: string | null; founded_year: number | null; email: string | null };
      expect(north.domain).toBe("northwind.example");
      expect(north.hq_city).toBeNull();
      expect(north.founded_year).toBeNull();
      expect(north.email).toBeNull();
    } finally {
      db.close();
    }
  });

  it("rejects www.Example.com and example.com as a duplicate domain", () => {
    const { file } = tempDb();
    expect(() =>
      seedDataset({
        dataDir: fixture("invalid-duplicate-domain"),
        databasePath: file,
        mode: "seed",
      }),
    ).toThrow(/duplicate domain/);
  });

  it("rejects founder names that differ only by spacing", () => {
    const { file } = tempDb();
    expect(() =>
      seedDataset({
        dataDir: fixture("invalid-founder-duplicate"),
        databasePath: file,
        mode: "seed",
      }),
    ).toThrow(/duplicate founder/);
  });

  it("rejects a missing source url", () => {
    const { file } = tempDb();
    expect(() =>
      seedDataset({
        dataDir: fixture("invalid-missing-source"),
        databasePath: file,
        mode: "seed",
      }),
    ).toThrow(/source/);
  });

  it("rejects a hiring note without a source url", () => {
    const { file } = tempDb();
    expect(() =>
      seedDataset({
        dataDir: fixture("invalid-hiring"),
        databasePath: file,
        mode: "seed",
      }),
    ).toThrow(/hiring_source_url/);
  });

  it("rejects a publicly confirmed inferred address", () => {
    const { file } = tempDb();
    expect(() =>
      seedDataset({
        dataDir: fixture("invalid-confidence"),
        databasePath: file,
        mode: "seed",
      }),
    ).toThrow(/publicly_confirmed/);
  });

  it("rejects a founder whose startup does not exist", () => {
    const { file } = tempDb();
    expect(() =>
      seedDataset({
        dataDir: fixture("invalid-startup-reference"),
        databasePath: file,
        mode: "seed",
      }),
    ).toThrow(/unknown startup/);
  });

  it("does not double rows when reset runs twice", () => {
    const { file } = tempDb();
    seedDataset({ dataDir: validDir, databasePath: file, mode: "reset" });
    const second = seedDataset({ dataDir: validDir, databasePath: file, mode: "reset" });
    expect(second).toMatchObject({ startups: 2, founders: 3, evidence: 10 });
  });

  it("leaves the previous database unchanged when validation fails", () => {
    const { file } = tempDb();
    seedDataset({ dataDir: validDir, databasePath: file, mode: "reset" });
    expect(() =>
      seedDataset({
        dataDir: fixture("invalid-missing-source"),
        databasePath: file,
        mode: "seed",
      }),
    ).toThrow(/source/);
    const report = collectQualityReport(file);
    expect(report.startups).toBe(2);
    expect(report.founders).toBe(3);
  });

  it("preserves profile and outreach for founders that remain", () => {
    const { dir, file } = tempDb();
    seedDataset({ dataDir: validDir, databasePath: file, mode: "reset" });
    const db = openDatabase(file);
    try {
      db.prepare(
        `INSERT INTO profile (
          id, full_name, headline, cv_text, cv_filename, goals_json, skills_json,
          industries_json, locations_json, updated_at
        ) VALUES ('local-user', 'Ananya Rao', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-06')`,
      ).run();
      db.prepare(
        `INSERT INTO outreach (
          id, founder_id, subject, body, fact_ids_json, template_id, variant, status,
          notes, follow_up_on, created_at, updated_at
        ) VALUES ('keep', 'nila-ada', 'Hello', 'Body', '[]', 'conservative', 0, 'draft', NULL, NULL, '2026-12-06', '2026-12-06')`,
      ).run();
      db.prepare(
        `INSERT INTO outreach (
          id, founder_id, subject, body, fact_ids_json, template_id, variant, status,
          notes, follow_up_on, created_at, updated_at
        ) VALUES ('drop', 'nila-grace', 'Hello', 'Body', '[]', 'conservative', 0, 'draft', NULL, NULL, '2026-12-06', '2026-12-06')`,
      ).run();
    } finally {
      db.close();
    }

    const dataDir = path.join(dir, "data");
    cpSync(validDir, dataDir, { recursive: true });
    const founders = path.join(dataDir, "founders.csv");
    const sources = path.join(dataDir, "sources.csv");
    writeFileSync(
      founders,
      readFileSync(founders, "utf8")
        .split(/\r?\n/)
        .filter((line) => !line.startsWith("nila-grace,"))
        .join("\n"),
    );
    writeFileSync(
      sources,
      readFileSync(sources, "utf8")
        .split(/\r?\n/)
        .filter((line) => !line.includes("nila-grace"))
        .join("\n"),
    );

    const seeded = seedDataset({ dataDir, databasePath: file, mode: "seed" });
    expect(seeded.founders).toBe(2);

    const check = openDatabase(file);
    try {
      expect(check.prepare("SELECT full_name FROM profile WHERE id = 'local-user'").get()).toEqual({
        full_name: "Ananya Rao",
      });
      expect(check.prepare("SELECT id FROM outreach WHERE id = 'keep'").get()).toEqual({ id: "keep" });
      expect(check.prepare("SELECT id FROM outreach WHERE id = 'drop'").get()).toBeUndefined();
    } finally {
      check.close();
    }
  });

  it("reset removes profile data and does not duplicate the directory", () => {
    const { file } = tempDb();
    seedDataset({ dataDir: validDir, databasePath: file, mode: "reset" });
    const db = openDatabase(file);
    try {
      db.prepare(
        `INSERT INTO profile (
          id, full_name, headline, cv_text, cv_filename, goals_json, skills_json,
          industries_json, locations_json, updated_at
        ) VALUES ('local-user', 'Ananya Rao', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-06')`,
      ).run();
    } finally {
      db.close();
    }
    seedDataset({ dataDir: validDir, databasePath: file, mode: "reset" });
    const check = openDatabase(file);
    try {
      expect(check.prepare("SELECT COUNT(*) AS n FROM profile").get()).toEqual({ n: 0 });
      expect(check.prepare("SELECT COUNT(*) AS n FROM startups").get()).toEqual({ n: 2 });
    } finally {
      check.close();
    }
  });
});

describe("quality report", () => {
  it("matches the hand-counted valid fixture", () => {
    const { file } = tempDb();
    seedDataset({ dataDir: validDir, databasePath: file, mode: "reset" });
    const report = collectQualityReport(file);
    expect(report.startups).toBe(2);
    expect(report.founders).toBe(3);
    expect(report.websites).toBe(2);
    expect(report.evidenceRows).toBe(10);
    expect(report.confidence).toEqual({
      publicly_confirmed: 0,
      domain_valid: 0,
      inferred: 0,
      unverified: 0,
      invalid: 0,
      unknown: 3,
      missing: 0,
    });
    expect(report.emailType).toEqual({
      personal: 0,
      role: 0,
      unknown: 0,
      none: 3,
      missing: 0,
    });
    expect(report.startupsWithRequiredEvidence).toBe(2);
    expect(report.foundersWithRequiredEvidence).toBe(3);
    expect(report.startupEvidenceCoveragePercent).toBe(100);
    expect(report.founderEvidenceCoveragePercent).toBe(100);
  });
});

describe("transactions", () => {
  it("rolls back a write when the transaction throws", () => {
    const { file } = tempDb();
    const db = openDatabase(file);
    try {
      db.exec("CREATE TABLE sample (id TEXT PRIMARY KEY)");
      expect(() =>
        withTransaction(db, () => {
          db.prepare("INSERT INTO sample (id) VALUES (?)").run("a");
          throw new Error("boom");
        }),
      ).toThrow(/boom/);
      expect(db.prepare("SELECT COUNT(*) AS n FROM sample").get()).toEqual({ n: 0 });
    } finally {
      db.close();
    }
  });
});
