export type FounderRecord = {
  id: string;
  startupId: string;
  name: string;
  role: string;
  bio: string | null;
  bioUrl: string | null;
  profileUrl: string | null;
  email: string | null;
  emailType: string | null;
  confidence: string | null;
  verificationStatus: string | null;
  verificationDetail: string | null;
  contactSourceUrl: string | null;
  lastVerified: string | null;
};

export type StartupRecord = {
  id: string;
  name: string;
  website: string;
  domain: string;
  industry: string;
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
};