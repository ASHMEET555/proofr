import type { Confidence, EmailType, Industry } from "./constants";

export type ValidationIssue = {
  file: string;
  row: number;
  message: string;
};

export type DomainNormalization = {
  file: string;
  row: number;
  id: string;
  from: string;
  to: string;
};

export type StartupRecord = {
  id: string;
  name: string;
  website: string;
  domain: string;
  industry: Industry;
  description: string;
  hqCity: string | null;
  hqRegion: string | null;
  foundedYear: number | null;
  stage: string | null;
  employeeCount: number | null;
  fundingNote: string | null;
  careersUrl: string | null;
  hiringNote: string | null;
  hiringSourceUrl: string | null;
  tags: string[];
  sourceUrl: string;
  lastVerified: string;
  row: number;
};

export type FounderRecord = {
  id: string;
  startupId: string;
  name: string;
  role: string;
  bio: string | null;
  bioUrl: string | null;
  profileUrl: string | null;
  email: string | null;
  emailType: EmailType | null;
  confidence: Confidence | null;
  verificationStatus: Confidence | null;
  verificationDetail: string | null;
  contactSourceUrl: string | null;
  lastVerified: string | null;
  row: number;
};

export type EvidenceRecord = {
  id: string;
  entityType: "startup" | "founder";
  entityId: string;
  field: string;
  url: string;
  fact: string;
  collectedOn: string;
  confidence: string;
  row: number;
};

export type LoadedDataset = {
  startups: StartupRecord[];
  founders: FounderRecord[];
  evidence: EvidenceRecord[];
  normalizations: DomainNormalization[];
};

export class SeedValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super(
      issues
        .map((issue) => `${issue.file} row ${issue.row}: ${issue.message}`)
        .join("\n"),
    );
    this.name = "SeedValidationError";
    this.issues = issues;
  }
}
