import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { INDUSTRIES } from "../ingest/constants";
import { getDb } from "../db/connection";
import {
  getUserProfile,
  isFactKind,
  updateUserProfile,
  type ProfileUpdateInput,
} from "./repository";
import type { UserProfile } from "./types";
import type { ProfileSnapshot } from "./snapshot";

export const PROFILE_COOKIE = "aagaz_profile";
const MAX_COOKIE = 3000;

export type { ProfileSnapshot };

export function toSnapshot(profile: UserProfile): ProfileSnapshot {
  return compactSnapshot({
    fullName: profile.fullName,
    headline: profile.headline,
    goals: profile.goals,
    skills: profile.skills,
    industries: profile.industries,
    locations: profile.locations,
    facts: profile.facts.map((f) => ({
      kind: f.kind,
      text: f.text.slice(0, 160),
      source: f.source,
      sortOrder: f.sortOrder,
    })),
  });
}

function compactSnapshot(snapshot: ProfileSnapshot): ProfileSnapshot {
  return {
    fullName: snapshot.fullName?.slice(0, 80) ?? null,
    headline: snapshot.headline?.slice(0, 140) ?? null,
    goals: snapshot.goals.slice(0, 4).map((g) => g.slice(0, 80)),
    skills: snapshot.skills.slice(0, 10).map((s) => s.slice(0, 40)),
    industries: snapshot.industries.slice(0, 6),
    locations: snapshot.locations.slice(0, 4).map((l) => l.slice(0, 40)),
    facts: snapshot.facts.slice(0, 6),
  };
}

function encode(snapshot: ProfileSnapshot): string | null {
  let copy = compactSnapshot(snapshot);
  for (let i = 0; i < 20; i++) {
    const raw = Buffer.from(JSON.stringify(copy), "utf8").toString("base64url");
    if (raw.length <= MAX_COOKIE) return raw;
    if (copy.facts.length) copy = { ...copy, facts: copy.facts.slice(0, -1) };
    else if (copy.skills.length > 3) copy = { ...copy, skills: copy.skills.slice(0, -1) };
    else if (copy.goals.length) copy = { ...copy, goals: copy.goals.slice(0, -1) };
    else return null;
  }
  return null;
}

function decode(raw: string): ProfileSnapshot | null {
  try {
    const json = Buffer.from(raw, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as ProfileSnapshot;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function applySnapshot(snapshot: ProfileSnapshot): UserProfile {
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
  return getUserProfile()!;
}

export function attachProfileCookie(response: NextResponse, profile?: UserProfile | null): void {
  const current = profile ?? getUserProfile();
  if (!current) return;
  const value = encode(toSnapshot(current));
  if (!value) return;
  response.cookies.set(PROFILE_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.VERCEL === "1",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export function jsonWithProfile(data: unknown, init?: { status?: number }) {
  const response = NextResponse.json(data, { status: init?.status ?? 200 });
  attachProfileCookie(response);
  return response;
}

function writeFacts(facts: ProfileSnapshot["facts"]): void {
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
  const jar = await cookies();
  const raw = jar.get(PROFILE_COOKIE)?.value;
  if (!raw) return;
  const snapshot = decode(raw);
  if (!snapshot) return;
  applySnapshot(snapshot);
}