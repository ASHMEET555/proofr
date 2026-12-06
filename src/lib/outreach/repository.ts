import { randomUUID } from "node:crypto";
import type { SqlValue } from "node:sqlite";
import { getDb, withTransaction } from "../db/connection";
import { renderEmail } from "../email/render";
import { getFounderBundle } from "../founders/repository";
import { getUserProfile } from "../profile/repository";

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

const ALLOWED_STATUS = new Set([
  "draft",
  "ready",
  "approved",
  "contacted_manual",
  "follow_up_planned",
  "replied_manual",
  "archived",
]);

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

export function getOutreachById(id: string): OutreachRecord | null {
  const row = getDb().prepare("SELECT * FROM outreach WHERE id = ?").get(id) as
    | Record<string, SqlValue>
    | undefined;
  return row ? mapRow(row) : null;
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
  if (patch.status && !ALLOWED_STATUS.has(patch.status)) {
    throw new Error(`Unsupported status: ${patch.status}`);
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