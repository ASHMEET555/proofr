import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync, type SqlValue } from "node:sqlite";
import { databasePath, isVercelDeployment, resolveFromRoot } from "../config";
import { seedDataset } from "./seed";

const globalForDb = globalThis as typeof globalThis & {
  __aagazDb?: DatabaseSync;
};

export function resolveDatabasePath(filename = databasePath()): string {
  return resolveFromRoot(filename);
}

export function openDatabase(filename: string): DatabaseSync {
  const resolved = resolveDatabasePath(filename);
  mkdirSync(path.dirname(resolved), { recursive: true });
  try {
    const db = new DatabaseSync(resolved);
    db.exec("PRAGMA foreign_keys = ON");
    return db;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not open SQLite database at ${resolved}: ${message}`);
  }
}

export function applySchema(db: DatabaseSync): void {
  const schemaPath = path.join(process.cwd(), "src", "lib", "db", "schema.sql");
  let sql: string;
  try {
    sql = readFileSync(schemaPath, "utf8");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Could not read SQLite schema at ${schemaPath}: ${message}`);
  }
  db.exec(sql);
}

function ensureDirectoryData(pathName: string): void {
  const resolved = resolveDatabasePath(pathName);
  let needsSeed = !existsSync(resolved);
  if (!needsSeed) {
    const probe = openDatabase(pathName);
    try {
      applySchema(probe);
      needsSeed = countRows(probe, "startups") === 0;
    } finally {
      probe.close();
    }
  }
  const autoSeed =
    needsSeed &&
    process.env.NODE_ENV !== "test" &&
    (isVercelDeployment() || process.env.AAGAZ_AUTO_SEED === "1");
  if (autoSeed) {
    seedDataset({ dataDir: "data", databasePath: pathName, mode: "seed" });
  }
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__aagazDb) {
    const pathName = databasePath();
    ensureDirectoryData(pathName);
    const db = openDatabase(pathName);
    applySchema(db);
    globalForDb.__aagazDb = db;
  }
  return globalForDb.__aagazDb;
}

export function closeDbForTests(): void {
  const cached = globalForDb.__aagazDb;
  if (!cached) return;
  cached.close();
  globalForDb.__aagazDb = undefined;
}

export function withTransaction(db: DatabaseSync, work: () => void): void {
  db.exec("BEGIN");
  try {
    work();
    db.exec("COMMIT");
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // The transaction is already closed.
    }
    throw error;
  }
}

export function countRows(db: DatabaseSync, table: string): number {
  const row = db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get();
  return numberValue(row?.n);
}

export function numberValue(value: SqlValue | undefined): number {
  if (typeof value === "number") return value;
  if (typeof value === "bigint") return Number(value);
  return 0;
}
