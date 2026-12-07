import { randomUUID } from "node:crypto";
import type { SqlValue } from "node:sqlite";
import { getDb, withTransaction } from "../db/connection";
import { renderEmail } from "../email/render";
import { getFounderBundle } from "../founders/repository";
import { getUserProfile } from "../profile/repository";
import { assertTransition, PATCHABLE_STATUSES, type OutreachStatus } from "./status";

export type OutreachRecord = {
  id: string;
  founderId: string;
  subject: string;
  body: string;
  factIds: string[];
  templateId: "overlap" | "conservative";
  variant: number;
  status: string;
  notes: string | null;
  followUpOn: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OutreachListItem = OutreachRecord & {
  founderName: string;
  companyName: string;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function mapRow(row: Record<string, SqlValue>): OutreachRecord {
  let factIds: string[] = [];
  try {
    factIds = JSON.parse(String(row.fact_ids_json)) as string[];
  } catch {
    factIds = [];
  }
  return {
    id: String(row.id),
    founderId: String(row.founder_id),
    subject: String(row.subject),
    body: String(row.body),
    factIds,
    templateId: String(row.template_id) as "overlap" | "conservative",
    variant: Number(row.variant),
    status: String(row.status),
    notes: typeof row.notes === "string" ? row.notes : null,
    followUpOn: typeof row.follow_up_on === "string" ? row.follow_up_on : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function upsertOutreachRecord(record: OutreachRecord): OutreachRecord {
  const templateId = record.templateId === "overlap" || record.templateId === "conservative"
    ? record.templateId
    : "conservative";
  const db = getDb();
  db.prepare(
    `INSERT INTO outreach (
      id, founder_id, subject, body, fact_ids_json, template_id, variant,
      status, notes, follow_up_on, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      founder_id = excluded.founder_id,
      subject = excluded.subject,
      body = excluded.body,
      fact_ids_json = excluded.fact_ids_json,
      template_id = excluded.template_id,
      variant = excluded.variant,
      status = excluded.status,
      notes = excluded.notes,
      follow_up_on = excluded.follow_up_on,
      updated_at = excluded.updated_at`,
  ).run(
    record.id,
    record.founderId,
    record.subject,
    record.body,
    JSON.stringify(record.factIds ?? []),
    templateId,
    Number.isFinite(record.variant) ? record.variant : 0,
    record.status || "draft",
    record.notes,
    record.followUpOn,
    record.createdAt || new Date().toISOString(),
    record.updatedAt || new Date().toISOString(),
  );
  return getOutreachById(record.id)!;
}

export function getOutreachById(id: string): OutreachRecord | null {
  const row = getDb().prepare("SELECT * FROM outreach WHERE id = ?").get(id) as
    | Record<string, SqlValue>
    | undefined;
  return row ? mapRow(row) : null;
}

export function markOutreachTestSent(id: string): OutreachRecord {
  const existing = getOutreachById(id);
  if (!existing) throw new Error("Outreach draft not found.");
  const now = new Date().toISOString();
  getDb()
    .prepare(`UPDATE outreach SET status = 'test_sent', updated_at = ? WHERE id = ?`)
    .run(now, id);
  return getOutreachById(id)!;
}

export function listOutreach(filters: { q?: string; status?: string } = {}): OutreachListItem[] {
  const rows = getDb()
    .prepare(
      `SELECT o.*, f.name AS founder_name, s.name AS company_name
       FROM outreach o
       INNER JOIN founders f ON f.id = o.founder_id
       INNER JOIN startups s ON s.id = f.startup_id
       ORDER BY o.updated_at DESC`,
    )
    .all() as Array<Record<string, SqlValue>>;
  const q = filters.q?.trim().toLowerCase();
  const status = filters.status?.trim();
  return rows
    .map((row) => ({
      ...mapRow(row),
      founderName: String(row.founder_name),
      companyName: String(row.company_name),
    }))
    .filter((row) => {
      if (status && row.status !== status) return false;
      if (!q) return true;
      const hay = `${row.founderName} ${row.companyName} ${row.subject}`.toLowerCase();
      return hay.includes(q);
    });
}

export function getOutreachByFounderId(founderId: string): OutreachRecord | null {
  const row = getDb()
    .prepare("SELECT * FROM outreach WHERE founder_id = ? ORDER BY updated_at DESC LIMIT 1")
    .get(founderId) as Record<string, SqlValue> | undefined;
  return row ? mapRow(row) : null;
}

export function createOrRegenerateOutreach(
  founderId: string,
  variant: number,
): { record: OutreachRecord; unchanged: boolean } {
  const profile = getUserProfile();
  if (!profile) {
    throw new Error("Create a profile before drafting outreach.");
  }
  const bundle = getFounderBundle(founderId);
  if (!bundle) {
    throw new Error("Founder not found.");
  }

  const rendered = renderEmail(profile, bundle.founder, bundle.startup, variant);
  const now = new Date().toISOString();
  const db = getDb();
  const existing = getOutreachByFounderId(founderId);

  withTransaction(db, () => {
    if (existing) {
      db.prepare(
        `UPDATE outreach SET
          subject = ?, body = ?, fact_ids_json = ?, template_id = ?, variant = ?,
          status = 'draft', updated_at = ?
         WHERE id = ?`,
      ).run(
        rendered.subject,
        rendered.body,
        JSON.stringify(rendered.usedFactIds),
        rendered.templateId,
        variant,
        now,
        existing.id,
      );
    } else {
      db.prepare(
        `INSERT INTO outreach (
          id, founder_id, subject, body, fact_ids_json, template_id, variant,
          status, notes, follow_up_on, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', NULL, NULL, ?, ?)`,
      ).run(
        randomUUID(),
        founderId,
        rendered.subject,
        rendered.body,
        JSON.stringify(rendered.usedFactIds),
        rendered.templateId,
        variant,
        now,
        now,
      );
    }
  });

  const record = getOutreachByFounderId(founderId);
  if (!record) throw new Error("Could not save outreach draft.");
  return { record, unchanged: rendered.unchangedFromPreviousVariant };
}

export type OutreachPatch = {
  subject?: string;
  body?: string;
  notes?: string | null;
  followUpOn?: string | null;
  status?: string;
};

export function patchOutreach(id: string, patch: OutreachPatch): OutreachRecord {
  const existing = getOutreachById(id);
  if (!existing) throw new Error("Outreach draft not found.");

  if (patch.status === "test_sent") {
    throw new Error("test_sent can only be set by the send route.");
  }
  if (patch.status) {
    if (!PATCHABLE_STATUSES.has(patch.status as OutreachStatus)) {
      throw new Error(`Unsupported status: ${patch.status}`);
    }
    assertTransition(existing.status, patch.status);
  }
  if (patch.followUpOn !== undefined && patch.followUpOn !== null && !DATE_RE.test(patch.followUpOn)) {
    throw new Error("followUpOn must use YYYY-MM-DD.");
  }

  const subject = patch.subject ?? existing.subject;
  const body = patch.body ?? existing.body;
  if (subject.length > 500) throw new Error("Subject is too long.");
  if (body.length > 20000) throw new Error("Body is too long.");

  const now = new Date().toISOString();
  getDb()
    .prepare(
      `UPDATE outreach SET
        subject = ?, body = ?, notes = ?, follow_up_on = ?, status = COALESCE(?, status), updated_at = ?
       WHERE id = ?`,
    )
    .run(
      subject,
      body,
      patch.notes === undefined ? existing.notes : patch.notes,
      patch.followUpOn === undefined ? existing.followUpOn : patch.followUpOn,
      patch.status ?? null,
      now,
      id,
    );
  return getOutreachById(id)!;
}