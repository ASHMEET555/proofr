import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { isVercelDeployment } from "../config";
import { INDUSTRIES } from "../ingest/constants";
import { getDb } from "../db/connection";
import {
  getUserProfile,
  isFactKind,
  updateUserProfile,
  type ProfileUpdateInput,
} from "./repository";
import type { UserProfile } from "./types";

export const PROFILE_COOKIE = "aagaz_profile";
const MAX_COOKIE = 3500;

type Snapshot = {
  fullName: string | null;
  headline: string | null;
  goals: string[];
  skills: string[];
  industries: string[];
  locations: string[];
  facts: Array<{ kind: string; text: string; source: string; sortOrder: number }>;
};

function toSnapshot(profile: UserProfile): Snapshot {
  return {
    fullName: profile.fullName,
    headline: profile.headline,
    goals: profile.goals,
    skills: profile.skills,
    industries: profile.industries,
    locations: profile.locations,
    facts: profile.facts.map((f) => ({
      kind: f.kind,
      text: f.text.slice(0, 400),
      source: f.source,
      sortOrder: f.sortOrder,
    })),
  };
}

function encode(snapshot: Snapshot): string | null {
  let copy: Snapshot = { ...snapshot, facts: [...snapshot.facts] };
  for (let i = 0; i < 40; i++) {
    const raw = Buffer.from(JSON.stringify(copy), "utf8").toString("base64url");
    if (raw.length <= MAX_COOKIE) return raw;
    if (copy.facts.length) copy = { ...copy, facts: copy.facts.slice(0, -1) };
    else if (copy.skills.length > 12) copy = { ...copy, skills: copy.skills.slice(0, 12) };
    else return raw.slice(0, MAX_COOKIE);
  }
  return null;
}

function decode(raw: string): Snapshot | null {
  try {
    const json = Buffer.from(raw, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as Snapshot;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function attachProfileCookie(response: NextResponse, profile?: UserProfile | null): void {
  if (!isVercelDeployment()) return;
  const current = profile ?? getUserProfile();
  if (!current) return;
  const value = encode(toSnapshot(current));
  if (!value) return;
  response.cookies.set(PROFILE_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export function jsonWithProfile(data: unknown, init?: { status?: number }) {
  const response = NextResponse.json(data, { status: init?.status ?? 200 });
  attachProfileCookie(response);
  return response;
}

function writeFacts(facts: Snapshot["facts"]): void {
  const db = getDb();
  db.prepare("DELETE FROM profile_facts").run();
  const insert = db.prepare(
    `INSERT INTO profile_facts (id, kind, text, source, sort_order) VALUES (?, ?, ?, ?, ?)`,
  );
  facts.forEach((fact, index) => {
    if (!isFactKind(fact.kind) || !fact.text.trim()) return;
    insert.run(
      randomUUID(),
      fact.kind,
      fact.text,
      fact.source === "cv" || fact.source === "manual" ? fact.source : "manual",
      fact.sortOrder ?? index,
    );
  });
}

export async function restoreProfileFromCookie(): Promise<void> {
  if (!isVercelDeployment()) return;
  const jar = await cookies();
  const raw = jar.get(PROFILE_COOKIE)?.value;
  if (!raw) return;
  const snapshot = decode(raw);
  if (!snapshot) return;
  const input: ProfileUpdateInput = {
    fullName: snapshot.fullName,
    headline: snapshot.headline,
    goals: Array.isArray(snapshot.goals) ? snapshot.goals : [],
    skills: Array.isArray(snapshot.skills) ? snapshot.skills : [],
    industries: (snapshot.industries ?? []).filter((item): item is NonNullable<ProfileUpdateInput["industries"]>[number] =>
      (INDUSTRIES as readonly string[]).includes(item),
    ),
    locations: Array.isArray(snapshot.locations) ? snapshot.locations : [],
  };
  updateUserProfile(input);
  writeFacts(snapshot.facts ?? []);
}

export type { ProfileFact };