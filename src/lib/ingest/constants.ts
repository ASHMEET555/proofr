export const INDUSTRIES = [
  "software",
  "ai",
  "developer-tools",
  "saas",
  "fintech",
  "healthtech",
  "climate",
  "consumer",
] as const;

export const CONFIDENCE_VALUES = [
  "publicly_confirmed",
  "domain_valid",
  "inferred",
  "unverified",
  "invalid",
  "unknown",
] as const;

export const EMAIL_TYPES = ["personal", "role", "unknown", "none"] as const;

export const STARTUP_COLUMNS = [
  "id",
  "name",
  "website",
  "domain",
  "industry",
  "description",
  "hq_city",
  "hq_region",
  "founded_year",
  "stage",
  "employee_count",
  "funding_note",
  "careers_url",
  "hiring_note",
  "hiring_source_url",
  "tags",
  "source_url",
  "last_verified",
] as const;

export const FOUNDER_COLUMNS = [
  "id",
  "startup_id",
  "name",
  "role",
  "bio",
  "bio_url",
  "profile_url",
  "email",
  "email_type",
  "confidence",
  "verification_status",
  "verification_detail",
  "contact_source_url",
  "last_verified",
] as const;

export const EVIDENCE_COLUMNS = [
  "id",
  "entity_type",
  "entity_id",
  "field",
  "url",
  "fact",
  "collected_on",
  "confidence",
] as const;

export const STARTUP_EVIDENCE_FIELDS = [
  "name",
  "website",
  "domain",
  "industry",
  "description",
  "hq_city",
  "hq_region",
  "founded_year",
  "stage",
  "employee_count",
  "funding_note",
  "careers_url",
  "hiring_note",
  "tags",
  "source_url",
] as const;

export const FOUNDER_EVIDENCE_FIELDS = [
  "name",
  "role",
  "bio",
  "bio_url",
  "profile_url",
  "email",
  "email_type",
  "confidence",
  "verification_status",
  "contact_source_url",
] as const;

export type Industry = (typeof INDUSTRIES)[number];
export type Confidence = (typeof CONFIDENCE_VALUES)[number];
export type EmailType = (typeof EMAIL_TYPES)[number];
