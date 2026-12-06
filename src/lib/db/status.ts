import "server-only";
import { getDb } from "./index";
import { numberValue } from "./connection";

export type DatabaseStatus =
  | { ok: true; foreignKeys: number }
  | { ok: false; message: string };

export function getDatabaseStatus(): DatabaseStatus {
  try {
    const db = getDb();
    const row = db.prepare("SELECT 1 AS ok").get();
    const foreignKeys = db.prepare("PRAGMA foreign_keys").get();
    if (numberValue(row?.ok) !== 1) {
      return { ok: false, message: "SELECT 1 did not return 1." };
    }
    return { ok: true, foreignKeys: numberValue(foreignKeys?.foreign_keys) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database connection failed.";
    return { ok: false, message };
  }
}
