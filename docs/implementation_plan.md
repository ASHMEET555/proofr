# Implementation plan

The assignment brief is the product source of truth. This file is the phase list and the gate for each phase. Phases 0–8 are implemented in code. Phase 2 meets the 30-company floor after the 7 December 2026 additions (Cashfree, Kissflow, Dukaan, InMobi, Freshworks, Delhivery). Re-run `npm run data:report` after seed.

## Phase 0 — Foundation

Next.js, Tailwind, shadcn, `node:sqlite`, environment example, gitignore, MIT license, research notes, architecture, and this plan.

Gate: `npm run dev` serves the home page, `getDb()` runs `SELECT 1`, foreign keys are on, lint is clean, and the assignment docx is still in the repo.

## Phase 1 — Schema and seed path

Tables, CSV validation, dedupe, `npm run db:seed`, `npm run db:reset`, `npm run data:report`, and Vitest on temporary databases.

Gate: the valid fixture loads 2 startups, 3 founders, and 10 evidence rows. Invalid fixtures fail with a file, row, and reason. Reset does not double rows. A failed validation does not change an existing database. Seed keeps profile and outreach for founders that remain.

## Phase 2 — Dataset

Replace `data/*.csv` with Indian startups verified from each company's own site. Floor 30, cap 50. Every required fact has an evidence URL. Regenerate `data/quality_report.json` from the command. Do not invent rows.

## Phase 3 — Profile

PDF upload via `unpdf`, optional DOCX via `mammoth`, section parser, editable facts, goals, skills, industries, and locations. Commit the fictional Ananya Rao text and PDF fixtures. A heading-less file becomes one raw fact.

## Phase 4 — Discovery

Weighted scorer, filters, ranked list, explanation chips. `docs/matching_methodology.md` quotes two examples printed by a script, not typed by hand.

## Phase 5 — Founder profile and email

Unknown fields say Unknown. Overlap and conservative templates. A grounding check removes used facts and fixed glue and requires that nothing else remains.

## Phase 6 — Tracker and send guard

Statuses persist. Simulation is the default. A posted founder address returns 403 and does not change status. `test_sent` cannot be set through the status update.

## Phase 7 — Polish and proof

Dashboard counts, data-quality page, empty states, Playwright path from the sample profile through a simulated send and a reload. `docs/e2e_validation.md` matches that run.

## Phase 8 — Submission pack

`docs/methodology.md` with the nine brief headings in order, `docs/cost_analysis.md`, a finished README, and `docs/walkthrough.md`. The Google Doc is a manual paste. Do not claim it exists until the user creates it.
