import { randomUUID } from "node:crypto";
import type { SqlValue } from "node:sqlite";
import { INDUSTRIES } from "../ingest/constants";
import { getDb, withTransaction } from "../db/connection";
import { LOCAL_PROFILE_ID } from "./constants";
import { inferListsFromFacts, parseCvText } from "./parser";
import type { ProfileIndustry, ProfileFact, UserProfile } from "./types";

function parseJsonArray(value: SqlValue | undefined): string[] {
  if (typeof value !== "string" || !value.trim()) return [];
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function parseIndustries(value: SqlValue | undefined): ProfileIndustry[] {
  const allowed = new Set<string>(INDUSTRIES);
  return parseJsonArray(value).filter((item): item is ProfileIndustry => allowed.has(item));
}

function rowToProfile(
  row: Record<string, SqlValue> | undefined,
  facts: ProfileFact[],
): UserProfile | null {
  if (!row) return null;
  return {
    id: String(row.id),
    fullName: typeof row.full_name === "string" ? row.full_name : null,
    headline: typeof row.headline === "string" ? row.headline : null,
    cvText: typeof row.cv_text === "string" ? row.cv_text : null,
    cvFilename: typeof row.cv_filename === "string" ? row.cv_filename : null,
    goals: parseJsonArray(row.goals_json),
    skills: parseJsonArray(row.skills_json),
    industries: parseIndustries(row.industries_json),
    locations: parseJsonArray(row.locations_json),
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : null,
    facts,
  };
}

export function getUserProfile(): UserProfile | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM profile WHERE id = ?").get(LOCAL_PROFILE_ID) as
    | Record<string, SqlValue>
    | undefined;
  const factRows = db
    .prepare(
      `SELECT id, kind, text, source, sort_order AS sortOrder
       FROM profile_facts ORDER BY sort_order ASC, id ASC`,
    )
    .all() as Array<Record<string, SqlValue>>;
  const facts: ProfileFact[] = factRows.map((fact) => ({
    id: String(fact.id),
    kind: fact.kind as ProfileFact["kind"],
    text: String(fact.text),
    source: fact.source as ProfileFact["source"],
    sortOrder: Number(fact.sortOrder ?? 0),
  }));
  return rowToProfile(row, facts);
}

export type ProfileUpdateInput = {
  fullName?: string | null;
  headline?: string | null;
  goals?: string[];
  skills?: string[];
  industries?: ProfileIndustry[];
  locations?: string[];
};

export function updateUserProfile(input: ProfileUpdateInput): UserProfile {
  const db = getDb();
  const existing = getUserProfile();
  const now = new Date().toISOString().slice(0, 10);
  const goals = input.goals ?? existing?.goals ?? [];
  const skills = input.skills ?? existing?.skills ?? [];
  const industries = input.industries ?? existing?.industries ?? [];
  const locations = input.locations ?? existing?.locations ?? [];
  const fullName = input.fullName !== undefined ? input.fullName : (existing?.fullName ?? null);
  const headline = input.headline !== undefined ? input.headline : (existing?.headline ?? null);

  withTransaction(db, () => {
    db.prepare(
      `INSERT INTO profile (
        id, full_name, headline, cv_text, cv_filename,
        goals_json, skills_json, industries_json, locations_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        full_name = excluded.full_name,
        headline = excluded.headline,
        goals_json = excluded.goals_json,
        skills_json = excluded.skills_json,
        industries_json = excluded.industries_json,
        locations_json = excluded.locations_json,
        updated_at = excluded.updated_at`,
    ).run(
      LOCAL_PROFILE_ID,
      fullName,
      headline,
      existing?.cvText ?? null,
      existing?.cvFilename ?? null,
      JSON.stringify(goals),
      JSON.stringify(skills),
      JSON.stringify(industries),
      JSON.stringify(locations),
      now,
    );
  });

  return getUserProfile()!;
}

export function applyCvToProfile(text: string, filename: string): UserProfile {
  const db = getDb();
  const parsed = parseCvText(text);
  const inferred = inferListsFromFacts(parsed.facts);
  const existing = getUserProfile();
  const now = new Date().toISOString().slice(0, 10);

  withTransaction(db, () => {
    db.prepare("DELETE FROM profile_facts WHERE source = 'cv'").run();
    const insertFact = db.prepare(
      `INSERT INTO profile_facts (id, kind, text, source, sort_order)
       VALUES (?, ?, ?, 'cv', ?)`,
    );
    parsed.facts.forEach((fact, index) => {
      insertFact.run(randomUUID(), fact.kind, fact.text, index);
    });

    const goals =
      existing?.goals && existing.goals.length > 0 ? existing.goals : inferred.goals.slice(0, 5);
    const skills =
      existing?.skills && existing.skills.length > 0 ? existing.skills : inferred.skills;
    const industries =
      existing?.industries && existing.industries.length > 0
        ? existing.industries
        : (["developer-tools", "fintech"] as ProfileIndustry[]);
    const locations =
      existing?.locations && existing.locations.length > 0
        ? existing.locations
        : ["Bengaluru", "Bangalore"];

    db.prepare(
      `INSERT INTO profile (
        id, full_name, headline, cv_text, cv_filename,
        goals_json, skills_json, industries_json, locations_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        full_name = COALESCE(excluded.full_name, profile.full_name),
        headline = COALESCE(excluded.headline, profile.headline),
        cv_text = excluded.cv_text,
        cv_filename = excluded.cv_filename,
        goals_json = excluded.goals_json,
        skills_json = excluded.skills_json,
        industries_json = excluded.industries_json,
        locations_json = excluded.locations_json,
        updated_at = excluded.updated_at`,
    ).run(
      LOCAL_PROFILE_ID,
      parsed.fullName ?? existing?.fullName ?? null,
      parsed.headline ?? existing?.headline ?? null,
      text,
      filename,
      JSON.stringify(goals),
      JSON.stringify(skills),
      JSON.stringify(industries),
      JSON.stringify(locations),
      now,
    );
  });

  return getUserProfile()!;
}

export const FACT_KINDS = ["education","experience","skill","project","interest","achievement","raw"] as const;
export function isFactKind(v: unknown): v is ProfileFact["kind"] { return typeof v==="string" && (FACT_KINDS as readonly string[]).includes(v); }
export function listProfileFacts(): ProfileFact[] { return getUserProfile()?.facts ?? []; }
export function createProfileFact(input:{kind:unknown;text:unknown}): ProfileFact {
  if(!isFactKind(input.kind)) throw new Error("Invalid fact kind.");
  const text = typeof input.text==="string" ? input.text.trim() : "";
  if(!text) throw new Error("Fact text is required.");
  if(text.length>2000) throw new Error("Fact text is too long.");
  const db=getDb(); const id=randomUUID();
  const max=db.prepare("SELECT COALESCE(MAX(sort_order),-1) AS n FROM profile_facts").get() as Record<string,SqlValue>|undefined;
  // Ensure local profile row exists so facts belong to it
  updateUserProfile({});
  db.prepare("INSERT INTO profile_facts (id,kind,text,source,sort_order) VALUES (?,?,?,'manual',?)").run(id,input.kind,text,numberFrom(max?.n)+1);
  return listProfileFacts().find(f=>f.id===id)!;
}
function numberFrom(v:SqlValue|undefined){ return typeof v==="number"?v:0; }
export function updateProfileFact(id:string,input:{kind?:unknown;text?:unknown}): ProfileFact|null {
  const existing=listProfileFacts().find(f=>f.id===id); if(!existing) return null;
  const kind=input.kind===undefined?existing.kind:input.kind; if(!isFactKind(kind)) throw new Error("Invalid fact kind.");
  const text=input.text===undefined?existing.text:(typeof input.text==="string"?input.text.trim():"");
  if(!text) throw new Error("Fact text is required."); if(text.length>2000) throw new Error("Fact text is too long.");
  // Edited facts become manual provenance: edited text is not verbatim CV extraction
  getDb().prepare("UPDATE profile_facts SET kind=?, text=?, source='manual' WHERE id=?").run(kind,text,id);
  return listProfileFacts().find(f=>f.id===id)!;
}
export function deleteProfileFact(id:string): boolean {
  const r=getDb().prepare("DELETE FROM profile_facts WHERE id=?").run(id) as unknown as {changes:number};
  return Number(r.changes)>0;
}
export function profileFromCvText(text: string): UserProfile {
  const parsed = parseCvText(text);
  const inferred = inferListsFromFacts(parsed.facts);
  const facts: ProfileFact[] = parsed.facts.map((fact, index) => ({
    id: `sample-${index}`,
    kind: fact.kind,
    text: fact.text,
    source: "cv",
    sortOrder: index,
  }));
  return {
    id: LOCAL_PROFILE_ID,
    fullName: parsed.fullName,
    headline: parsed.headline,
    cvText: text,
    cvFilename: "cv.txt",
    goals: inferred.goals.slice(0, 5),
    skills: inferred.skills,
    industries: ["developer-tools", "fintech"],
    locations: ["Bengaluru", "Bangalore"],
    updatedAt: null,
    facts,
  };
}