# System design

Module-by-module description of what the code actually does. Paths are from the repo root.

---

## Profile management

**Purpose.** Capture a single candidate: name, headline, skills, goals, industries, locations, CV text, and fact lines.

**Main files.** `src/lib/profile/{extract,structured,parser,repository,types,constants,cookie,snapshot}.ts`, `src/app/api/profile/**`, `src/app/(workspace)/profile/page.tsx`.

**Input.** PDF / DOCX / TXT (≤ 5 MB), pasted text, sample Ananya Rao, or JSON PUT of preferences.

**Processing.** `extractCvText` (`unpdf` / `mammoth` / UTF-8). Scanned/low-text PDFs throw; Tesseract is **not** invoked inside the app. `structureCvText` splits sections by heading regex, maps lines to fact kinds, aliases skills. `applyCvToProfile` writes `profile` + `profile_facts`.

**Output.** `UserProfile` JSON to the client; cookie snapshot via `jsonWithProfile` for hosted hydrate.

**Database.** `profile`, `profile_facts`.

**Errors.** 400 missing file, empty text, oversized file, scanned PDF, invalid industries.

**Tests.** `tests/unit/ingest-profile.test.ts`, `profile-facts.test.ts`, `profile-matching.test.ts`.

User-editable in UI: name, headline, skills, goals, industries, locations. Individual fact rows are not a dedicated editor; re-upload or paste replaces facts. Sample: `POST /api/profile/sample`. Matching reads `getUserProfile()`.

---

## Founder discovery

**Purpose.** Rank named founders against the saved profile.

**Main files.** `src/lib/matching/{score,rank,weights,tokenize,startup-row,types}.ts`, `src/lib/founders/repository.ts`, `src/app/(workspace)/discover/page.tsx`, `src/app/(workspace)/founders/[id]/page.tsx`.

**Input.** Profile + startup/founder rows. Query params for search and filters on Discover.

**Processing.** `rankStartups` scores each startup, attaches founders, sorts by score then name. Search matches name/company text. Filters constrain industry and similar fields as implemented on the page.

**Output.** Ranked cards with chips; founder page via `getFounderBundle` (role, bio, evidence URLs).

**Database.** Read `startups`, `founders`, `evidence`.

**Errors.** Empty directory if seed never ran; hosted empty `/tmp` until auto-seed.

**Tests.** `profile-matching.test.ts`.

---

## Matching engine

See [matching-methodology.md](matching-methodology.md) for the formula and worked examples.

**Purpose.** Deterministic overlap score, not a generative rank.

**Main files.** `src/lib/matching/score.ts`, `weights.ts`.

**Missing fields.** If skills/industries/locations/tokens/goals are empty, that component stays 0 (skill Jaccard is skipped when `skills.length === 0`). Hiring is 0 unless `hiring_note` is set.

**Why not LLM ranking.** Scores must be replayable in `matching:examples` and unit tests. An LLM would hide why Postman beats another company.

---

## Email generation

**Purpose.** Draft a short note from saved facts and company fields.

**Main files.** `src/lib/email/{render,templates,facts,grounding}.ts`, `src/lib/outreach/repository.ts`.

**Templates.** `overlap` (skill/token/hiring contribution) or `conservative` (no invented connection). `variant` rotates which overlap factor is quoted.

**Processing.** Select fact texts, fill glue fragments, `assertGrounded` (strip facts + glue; leftover letters throw), strip email addresses from the generated body, reject denylisted phrases (`we met`, `mutual friend`, …).

**Output.** `outreach` row: subject, body, `fact_ids_json`, `template_id`, `variant`.

**User edit.** Subject, body, notes, follow-up date, status (except `test_sent` via PATCH).

**Errors.** 400 no profile; 404 unknown founder; 500 ungrounded generation.

**Tests.** `tests/unit/email.test.ts`, `email-grounding.test.ts`.

**Fictional example.** Candidate “Ananya Rao”, skill “REST APIs”, company “Postman” (developer-tools, Bangalore). Overlap body quotes those strings and an internship ask; it does not claim a meeting or funding round.

---

## Outreach tracking

**Purpose.** Track review and **simulation**, not founder mailbox delivery.

**Main files.** `src/lib/outreach/{status,repository,guard,send,storage}.ts`, `src/app/api/outreach/**`.

**Statuses.** `draft` → `ready` → `approved` → `test_sent` (send only) or manual `contacted_manual` / `follow_up_planned` / `replied_manual` / `archived`. Transitions in `status.ts`.

**Simulation.** `OUTREACH_MODE=simulation` (default): `markOutreachTestSent`, no SMTP.

**Allowlist.** `requestedTo` must equal `ALLOWED_TEST_EMAIL` when provided; SMTP mode requires host + allowlist; allowlist cannot equal a founder `email` in SQLite.

**Why block founder send.** The assignment is discovery + grounded drafts, not unsolicited mail to real people.

**Tests.** `outreach-guard.test.ts`, `outreach-send.test.ts`, `outreach-api.test.ts`, `tests/e2e/outreach.spec.ts`.

---

## Data quality

**Purpose.** Show coverage honestly.

**Main files.** `src/lib/data-quality.ts`, `src/lib/db/report.ts`, `src/app/(workspace)/data-quality/page.tsx`, `scripts/data-report.ts`.

**Measurements.** Startup/founder/evidence counts, email type/confidence histograms, hiring notes, required-field coverage.

**Gaps.** Hiring notes 0 in the current seed; 57 unknown contacts; 4 role inboxes only.

**Tests.** Report script is the live check (`npm run data:report`). Foundation tests cover schema load.

---

## Ingest and seed

**Purpose.** Load CSV into SQLite with evidence.

**Main files.** `src/lib/ingest/{csv,validate,normalize,dedupe,types,constants}.ts`, `src/lib/db/seed.ts`, `scripts/db-seed.ts`, `scripts/db-reset.ts`.

**Input.** `data/startups.csv`, `founders.csv`, `sources.csv`.

**Processing.** Parse, industry CHECK, unique domain, required evidence URLs, upsert.

**Not live:** `src/lib/ingest/scrape/*` adapters.

**Tests.** `tests/unit/foundation.test.ts`, `ingest-profile.test.ts`.
