CREATE TABLE IF NOT EXISTS startups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  website TEXT NOT NULL,
  domain TEXT NOT NULL UNIQUE,
  industry TEXT NOT NULL CHECK (
    industry IN (
      'software',
      'ai',
      'developer-tools',
      'saas',
      'fintech',
      'healthtech',
      'climate',
      'consumer'
    )
  ),
  description TEXT NOT NULL,
  hq_city TEXT,
  hq_region TEXT,
  founded_year INTEGER,
  stage TEXT,
  employee_count INTEGER,
  funding_note TEXT,
  careers_url TEXT,
  hiring_note TEXT,
  hiring_source_url TEXT,
  tags_json TEXT NOT NULL DEFAULT '[]',
  source_url TEXT NOT NULL,
  last_verified TEXT NOT NULL,
  CHECK (
    (hiring_note IS NULL AND hiring_source_url IS NULL)
    OR (hiring_note IS NOT NULL AND hiring_source_url IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS founders (
  id TEXT PRIMARY KEY,
  startup_id TEXT NOT NULL REFERENCES startups(id),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT,
  bio_url TEXT,
  profile_url TEXT,
  email TEXT,
  email_type TEXT CHECK (
    email_type IS NULL OR email_type IN ('personal', 'role', 'unknown', 'none')
  ),
  confidence TEXT CHECK (
    confidence IS NULL OR confidence IN (
      'publicly_confirmed',
      'domain_valid',
      'inferred',
      'unverified',
      'invalid',
      'unknown'
    )
  ),
  verification_status TEXT CHECK (
    verification_status IS NULL OR verification_status IN (
      'publicly_confirmed',
      'domain_valid',
      'inferred',
      'unverified',
      'invalid',
      'unknown'
    )
  ),
  verification_detail TEXT,
  contact_source_url TEXT,
  last_verified TEXT
);

CREATE TABLE IF NOT EXISTS evidence (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('startup', 'founder')),
  entity_id TEXT NOT NULL,
  field TEXT NOT NULL,
  url TEXT NOT NULL,
  fact TEXT NOT NULL,
  collected_on TEXT NOT NULL,
  confidence TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS profile (
  id TEXT PRIMARY KEY,
  full_name TEXT,
  headline TEXT,
  cv_text TEXT,
  cv_filename TEXT,
  goals_json TEXT,
  skills_json TEXT,
  industries_json TEXT,
  locations_json TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (
    kind IN (
      'education',
      'experience',
      'skill',
      'project',
      'interest',
      'achievement',
      'raw'
    )
  ),
  text TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('cv', 'manual', 'answer')),
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS outreach (
  id TEXT PRIMARY KEY,
  founder_id TEXT NOT NULL REFERENCES founders(id),
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  fact_ids_json TEXT NOT NULL DEFAULT '[]',
  template_id TEXT NOT NULL CHECK (template_id IN ('overlap', 'conservative')),
  variant INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (
    status IN (
      'draft',
      'ready',
      'approved',
      'test_sent',
      'contacted_manual',
      'follow_up_planned',
      'replied_manual',
      'archived'
    )
  ),
  notes TEXT,
  follow_up_on TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ingestion_sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL,
  base_url TEXT NOT NULL,
  robots_url TEXT,
  policy_status TEXT NOT NULL DEFAULT 'pending',
  policy_notes TEXT,
  last_run_at TEXT
);

CREATE TABLE IF NOT EXISTS ingestion_runs (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  status TEXT NOT NULL DEFAULT 'running',
  dry_run INTEGER NOT NULL DEFAULT 0,
  stats_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS founder_verification (
  founder_id TEXT PRIMARY KEY REFERENCES founders(id),
  status TEXT NOT NULL CHECK (status IN ('verified','corroborated','unverified','needs_review')),
  source_count INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS company_sources (
  startup_id TEXT NOT NULL REFERENCES startups(id),
  source_id TEXT NOT NULL,
  source_url TEXT NOT NULL,
  country TEXT,
  batch TEXT,
  collected_on TEXT NOT NULL,
  PRIMARY KEY (startup_id, source_id, source_url)
);

CREATE INDEX IF NOT EXISTS idx_founders_startup ON founders(startup_id);
CREATE INDEX IF NOT EXISTS idx_evidence_entity ON evidence(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_evidence_field ON evidence(entity_type, entity_id, field);
CREATE INDEX IF NOT EXISTS idx_outreach_founder ON outreach(founder_id);
CREATE INDEX IF NOT EXISTS idx_outreach_status ON outreach(status);
CREATE INDEX IF NOT EXISTS idx_profile_facts_kind ON profile_facts(kind);
