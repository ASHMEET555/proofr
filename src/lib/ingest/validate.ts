import { existsSync } from "node:fs";
import {
  CONFIDENCE_VALUES,
  EMAIL_TYPES,
  EVIDENCE_COLUMNS,
  FOUNDER_COLUMNS,
  FOUNDER_EVIDENCE_FIELDS,
  INDUSTRIES,
  STARTUP_COLUMNS,
  STARTUP_EVIDENCE_FIELDS,
  type Confidence,
  type EmailType,
  type Industry,
} from "./constants";
import { csvPath, readCsv } from "./csv";
import {
  findDuplicateDomains,
  findDuplicateFounders,
  findDuplicateIds,
} from "./dedupe";
import {
  canonicalDomain,
  domainFromWebsite,
  emptyToNull,
  isHttpUrl,
  isIsoDate,
  isSlugId,
  splitTags,
} from "./normalize";
import type {
  DomainNormalization,
  EvidenceRecord,
  FounderRecord,
  LoadedDataset,
  StartupRecord,
  ValidationIssue,
} from "./types";
import { SeedValidationError } from "./types";

const STARTUP_FIELDS = new Set<string>(STARTUP_EVIDENCE_FIELDS);
const FOUNDER_FIELDS = new Set<string>(FOUNDER_EVIDENCE_FIELDS);
const CONFIDENCE = new Set<string>(CONFIDENCE_VALUES);
const EMAIL_TYPE = new Set<string>(EMAIL_TYPES);
const INDUSTRY = new Set<string>(INDUSTRIES);

export function loadDataset(directory: string): LoadedDataset {
  const issues: ValidationIssue[] = [];
  const startups = readStartups(directory, issues);
  const founders = readFounders(directory, issues, new Set(startups.map((row) => row.id)));
  const evidence = readEvidence(directory, issues, startups, founders);

  issues.push(
    ...findDuplicateIds(
      "startups.csv",
      startups.map((row) => ({ row: row.row, id: row.id })),
    ),
    ...findDuplicateIds(
      "founders.csv",
      founders.map((row) => ({ row: row.row, id: row.id })),
    ),
    ...findDuplicateIds(
      "sources.csv",
      evidence.map((row) => ({ row: row.row, id: row.id })),
    ),
    ...findDuplicateDomains(startups.map((row) => ({ row: row.row, domain: row.domain }))),
    ...findDuplicateFounders(
      founders.map((row) => ({
        row: row.row,
        startupId: row.startupId,
        name: row.name,
      })),
    ),
    ...missingEvidence(startups, founders, evidence),
  );

  if (issues.length > 0) {
    throw new SeedValidationError(sortIssues(issues));
  }

  return {
    startups,
    founders,
    evidence,
    normalizations: datasetNormalizations(startups),
  };
}

function readStartups(directory: string, issues: ValidationIssue[]): StartupRecord[] {
  const file = "startups.csv";
  const table = readTable(directory, file, STARTUP_COLUMNS, issues);
  const normalizations: DomainNormalization[] = [];
  const startups: StartupRecord[] = [];

  for (const { row, values } of table) {
    const id = values.id ?? "";
    const name = values.name ?? "";
    const website = values.website ?? "";
    const rawDomain = values.domain ?? "";
    const industry = values.industry ?? "";
    const description = values.description ?? "";
    const sourceUrl = values.source_url ?? "";
    const lastVerified = values.last_verified ?? "";
    const hiringNote = emptyToNull(values.hiring_note);
    const hiringSourceUrl = emptyToNull(values.hiring_source_url);

    if (!isSlugId(id)) issues.push(issue(file, row, "id must be a lowercase slug"));
    if (!name) issues.push(issue(file, row, "name is required"));
    if (!description) issues.push(issue(file, row, "description is required"));
    if (!sourceUrl) issues.push(issue(file, row, "source_url is required"));
    else if (!isHttpUrl(sourceUrl)) {
      issues.push(issue(file, row, "source_url must be an http(s) URL"));
    }
    if (!lastVerified) issues.push(issue(file, row, "last_verified is required"));
    else if (!isIsoDate(lastVerified)) {
      issues.push(issue(file, row, "last_verified must be YYYY-MM-DD"));
    }
    if (!INDUSTRY.has(industry)) {
      issues.push(issue(file, row, `industry must be one of ${INDUSTRIES.join(", ")}`));
    }
    if (!rawDomain) issues.push(issue(file, row, "domain is required"));

    const hostname = domainFromWebsite(website);
    if (!website || !hostname) {
      issues.push(issue(file, row, "website must be an http(s) URL"));
    }

    let domain = rawDomain ? canonicalDomain(rawDomain) : "";
    if (hostname) {
      if (rawDomain.trim() !== hostname) {
        normalizations.push({
          file,
          row,
          id,
          from: rawDomain,
          to: hostname,
        });
      }
      domain = hostname;
    }
    if (rawDomain && !domain) {
      issues.push(issue(file, row, "domain is empty after normalization"));
    }

    const careersUrl = optionalUrl(file, row, "careers_url", values.careers_url, issues);
    const hiringUrl = optionalUrl(
      file,
      row,
      "hiring_source_url",
      values.hiring_source_url,
      issues,
    );
    if ((hiringNote === null) !== (hiringSourceUrl === null)) {
      issues.push(
        issue(
          file,
          row,
          "hiring_source_url is required when hiring_note is set, and hiring_note is required when hiring_source_url is set",
        ),
      );
    }

    startups.push({
      id,
      name,
      website,
      domain,
      industry: industry as Industry,
      description,
      hqCity: emptyToNull(values.hq_city),
      hqRegion: emptyToNull(values.hq_region),
      foundedYear: optionalInt(file, row, "founded_year", values.founded_year, issues, 1800, 2100),
      stage: emptyToNull(values.stage),
      employeeCount: optionalInt(file, row, "employee_count", values.employee_count, issues, 1, 10000000),
      fundingNote: emptyToNull(values.funding_note),
      careersUrl,
      hiringNote,
      hiringSourceUrl: hiringUrl,
      tags: splitTags(values.tags ?? ""),
      sourceUrl,
      lastVerified,
      row,
    });
  }

  if (table.length === 0 && !issues.some((item) => item.file === file)) {
    issues.push(issue(file, 1, "at least one startup is required"));
  }

  attachNormalizations(startups, normalizations);
  return startups;
}

const normalizationByRow = new WeakMap<StartupRecord, DomainNormalization>();

function attachNormalizations(
  startups: StartupRecord[],
  normalizations: DomainNormalization[],
) {
  for (const item of normalizations) {
    const startup = startups.find((row) => row.row === item.row && row.id === item.id);
    if (startup) normalizationByRow.set(startup, item);
  }
}

function readFounders(
  directory: string,
  issues: ValidationIssue[],
  startupIds: Set<string>,
): FounderRecord[] {
  const file = "founders.csv";
  const table = readTable(directory, file, FOUNDER_COLUMNS, issues);
  const founders: FounderRecord[] = [];

  for (const { row, values } of table) {
    const id = values.id ?? "";
    const startupId = values.startup_id ?? "";
    const name = values.name ?? "";
    const role = values.role ?? "";
    const email = emptyToNull(values.email);
    const emailType = emptyToNull(values.email_type);
    const confidence = emptyToNull(values.confidence);
    const verificationStatus = emptyToNull(values.verification_status);
    const contactSourceUrl = optionalUrl(
      file,
      row,
      "contact_source_url",
      values.contact_source_url,
      issues,
    );

    if (!isSlugId(id)) issues.push(issue(file, row, "id must be a lowercase slug"));
    if (!startupId) issues.push(issue(file, row, "startup_id is required"));
    else if (!startupIds.has(startupId)) {
      issues.push(issue(file, row, `unknown startup_id ${startupId}`));
    }
    if (!name) issues.push(issue(file, row, "name is required"));
    if (!role) issues.push(issue(file, row, "role is required"));
    if (emailType && !EMAIL_TYPE.has(emailType)) {
      issues.push(issue(file, row, `email_type must be one of ${EMAIL_TYPES.join(", ")}`));
    }
    if (confidence && !CONFIDENCE.has(confidence)) {
      issues.push(issue(file, row, `confidence must be one of ${CONFIDENCE_VALUES.join(", ")}`));
    }
    if (verificationStatus && !CONFIDENCE.has(verificationStatus)) {
      issues.push(
        issue(
          file,
          row,
          `verification_status must be one of ${CONFIDENCE_VALUES.join(", ")}`,
        ),
      );
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      issues.push(issue(file, row, "email format is invalid"));
    }
    if (email && (!emailType || !confidence || !contactSourceUrl)) {
      issues.push(
        issue(
          file,
          row,
          "a non-empty email needs contact_source_url, email_type, and confidence",
        ),
      );
    }
    if (confidence === "publicly_confirmed" && !contactSourceUrl) {
      issues.push(issue(file, row, "publicly_confirmed requires contact_source_url"));
    }
    if (confidence === "publicly_confirmed" && emailType === "none") {
      issues.push(issue(file, row, "publicly_confirmed forbids email_type none"));
    }
    if (confidence === "publicly_confirmed" && verificationStatus === "inferred") {
      issues.push(
        issue(file, row, "an inferred address cannot be publicly_confirmed"),
      );
    }

    const lastVerified = emptyToNull(values.last_verified);
    if (lastVerified && !isIsoDate(lastVerified)) {
      issues.push(issue(file, row, "last_verified must be YYYY-MM-DD"));
    }

    founders.push({
      id,
      startupId,
      name,
      role,
      bio: emptyToNull(values.bio),
      bioUrl: optionalUrl(file, row, "bio_url", values.bio_url, issues),
      profileUrl: optionalUrl(file, row, "profile_url", values.profile_url, issues),
      email,
      emailType: emailType as EmailType | null,
      confidence: confidence as Confidence | null,
      verificationStatus: verificationStatus as Confidence | null,
      verificationDetail: emptyToNull(values.verification_detail),
      contactSourceUrl,
      lastVerified,
      row,
    });
  }

  return founders;
}

function readEvidence(
  directory: string,
  issues: ValidationIssue[],
  startups: StartupRecord[],
  founders: FounderRecord[],
): EvidenceRecord[] {
  const file = "sources.csv";
  const table = readTable(directory, file, EVIDENCE_COLUMNS, issues);
  const startupIds = new Set(startups.map((row) => row.id));
  const founderIds = new Set(founders.map((row) => row.id));
  const evidence: EvidenceRecord[] = [];

  for (const { row, values } of table) {
    const id = values.id ?? "";
    const entityType = values.entity_type ?? "";
    const entityId = values.entity_id ?? "";
    const field = values.field ?? "";
    const url = values.url ?? "";
    const fact = values.fact ?? "";
    const collectedOn = values.collected_on ?? "";
    const confidence = values.confidence ?? "";

    if (!isSlugId(id)) issues.push(issue(file, row, "id must be a lowercase slug"));
    if (entityType !== "startup" && entityType !== "founder") {
      issues.push(issue(file, row, "entity_type must be startup or founder"));
    }
    if (!entityId) issues.push(issue(file, row, "entity_id is required"));
    else if (entityType === "startup" && !startupIds.has(entityId)) {
      issues.push(issue(file, row, `unknown startup id ${entityId}`));
    } else if (entityType === "founder" && !founderIds.has(entityId)) {
      issues.push(issue(file, row, `unknown founder id ${entityId}`));
    }
    if (!field) issues.push(issue(file, row, "field is required"));
    else if (entityType === "startup" && !STARTUP_FIELDS.has(field)) {
      issues.push(issue(file, row, `unknown startup field ${field}`));
    } else if (entityType === "founder" && !FOUNDER_FIELDS.has(field)) {
      issues.push(issue(file, row, `unknown founder field ${field}`));
    }
    if (!url) issues.push(issue(file, row, "url is required"));
    else if (!isHttpUrl(url)) issues.push(issue(file, row, "url must be an http(s) URL"));
    if (!fact) issues.push(issue(file, row, "fact is required"));
    if (!collectedOn) issues.push(issue(file, row, "collected_on is required"));
    else if (!isIsoDate(collectedOn)) {
      issues.push(issue(file, row, "collected_on must be YYYY-MM-DD"));
    }
    if (!confidence) issues.push(issue(file, row, "confidence is required"));

    if (entityType === "startup" || entityType === "founder") {
      evidence.push({
        id,
        entityType,
        entityId,
        field,
        url,
        fact,
        collectedOn,
        confidence,
        row,
      });
    }
  }

  return evidence;
}

function missingEvidence(
  startups: StartupRecord[],
  founders: FounderRecord[],
  evidence: EvidenceRecord[],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const startup of startups) {
    for (const field of ["website", "description"] as const) {
      const found = evidence.some(
        (item) =>
          item.entityType === "startup" &&
          item.entityId === startup.id &&
          item.field === field,
      );
      if (!found) {
        issues.push(
          issue(
            "sources.csv",
            1,
            `startup ${startup.id} is missing ${field} evidence`,
          ),
        );
      }
    }
  }
  for (const founder of founders) {
    for (const field of ["name", "role"] as const) {
      const found = evidence.some(
        (item) =>
          item.entityType === "founder" &&
          item.entityId === founder.id &&
          item.field === field,
      );
      if (!found) {
        issues.push(
          issue("sources.csv", 1, `founder ${founder.id} is missing ${field} evidence`),
        );
      }
    }
  }
  return issues;
}

function readTable(
  directory: string,
  file: string,
  columns: readonly string[],
  issues: ValidationIssue[],
): Array<{ row: number; values: Record<string, string> }> {
  const fullPath = csvPath(directory, file);
  if (!existsSync(fullPath)) {
    issues.push(issue(file, 1, `missing file ${file}`));
    return [];
  }
  const { headers, rows } = readCsv(fullPath);
  if (headers.length === 0) {
    issues.push(issue(file, 1, "header row is required"));
    return [];
  }
  for (const column of columns) {
    if (!headers.includes(column)) {
      issues.push(issue(file, 1, `missing column ${column}`));
    }
  }
  return rows;
}

function optionalUrl(
  file: string,
  row: number,
  label: string,
  value: string | undefined,
  issues: ValidationIssue[],
): string | null {
  const text = emptyToNull(value);
  if (text && !isHttpUrl(text)) {
    issues.push(issue(file, row, `${label} must be an http(s) URL`));
  }
  return text;
}

function optionalInt(
  file: string,
  row: number,
  label: string,
  value: string | undefined,
  issues: ValidationIssue[],
  min: number,
  max: number,
): number | null {
  const text = emptyToNull(value);
  if (!text) return null;
  if (!/^\d+$/.test(text)) {
    issues.push(issue(file, row, `${label} must be an integer`));
    return null;
  }
  const parsed = Number(text);
  if (parsed < min || parsed > max) {
    issues.push(issue(file, row, `${label} is out of range`));
    return null;
  }
  return parsed;
}

function issue(file: string, row: number, message: string): ValidationIssue {
  return { file, row, message };
}

function sortIssues(issues: ValidationIssue[]): ValidationIssue[] {
  return [...issues].sort((a, b) => a.file.localeCompare(b.file) || a.row - b.row);
}

export function datasetNormalizations(startups: StartupRecord[]): DomainNormalization[] {
  return startups.flatMap((startup) => {
    const item = normalizationByRow.get(startup);
    return item ? [item] : [];
  });
}

export function loadDatasetWithNormalizations(directory: string): LoadedDataset {
  const loaded = loadDataset(directory);
  return {
    ...loaded,
    normalizations: datasetNormalizations(loaded.startups),
  };
}
