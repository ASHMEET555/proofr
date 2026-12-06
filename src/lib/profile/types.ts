import type { INDUSTRIES } from "../ingest/constants";

export type ProfileIndustry = (typeof INDUSTRIES)[number];

export type FactKind =
  | "education"
  | "experience"
  | "skill"
  | "project"
  | "interest"
  | "achievement"
  | "raw";

export type ProfileFact = {
  id: string;
  kind: FactKind;
  text: string;
  source: "cv" | "manual" | "answer";
  sortOrder: number;
};

export type UserProfile = {
  id: string;
  fullName: string | null;
  headline: string | null;
  cvText: string | null;
  cvFilename: string | null;
  goals: string[];
  skills: string[];
  industries: ProfileIndustry[];
  locations: string[];
  updatedAt: string | null;
  facts: ProfileFact[];
};

export type ParsedFact = {
  kind: FactKind;
  text: string;
};