# Data ingestion research — 2026-12-07

Branch: `feat/aagaz-data-ingestion` (from `main` after UI merge; not `main`, not `feat/aagaz-ui-redesign`).

## Baseline
30 startups, 61 founders, 237 evidence. 47 unit tests passed before changes.

## Sources implemented (registry + runtime robots check)
- YC `https://www.ycombinator.com/companies/` — implemented adapter. Live dry-run 2026-12-07: discovered 0 companies with generic public-HTML parser (directory is JS-heavy; no hidden API used). Failed pages: 0. Honest result, not fabricated.
- Antler India `https://india.antler.co/` — implemented. Live dry-run: 5 candidate links, 4 founder mentions from linked pages, 1 failed page (Antler portfolio response >1MB limit). Generic parser noisy (nav links); nav-name denylist added. Dry-run writes no companies/founders.
- Antler Global `https://www.antler.co/portfolio/` — implemented, same parser.
- Skipped pending per-source robots/terms review: India Accelerator, Entrepreneur First, 500 Global, a16z, Accel, Sequoia. Listed by `npm run data:sources`.

Enrichment of existing 3 companies (`--enrich-only --limit 3`): 0 founders extracted, 0 failed. Existing dataset already evidence-backed.

## Rules
Founder only on explicit "Founded by / Co-founded by / Name, Founder|Co-founder". CEO-only never extracted. Same-domain only, ≤6 pages/company, timeout, 1 retry, size limit, cache in `.cache/ingest` (gitignored), robots fail-closed on explicit disallow, 403/429 stops.

## Counts after
No real (non-dry) source sync run, so no new founders claimed. Verified/corroborated in `founder_verification`: 0 (existing founders predate table; their evidence remains in `evidence`). Report extended counts computed live.

## CV / OCR
Structured stages: normalize → sections (incl. uppercase) → fields (name/email/phone) → skill aliases with boundary + ambiguous-token guards (`go/c/r`) → confidence/method per fact. Paste endpoint `POST /api/profile/paste` + profile UI. New CV replaces only `source='cv'` facts; manual facts/preferences preserved (existing `applyCvToProfile`). Scanned PDF: embedded-text check, then clear Tesseract/OCRmyPDF instructions; no silent save.

## Matching evaluation
`npm run matching:evaluate` on 15 fixtures vs 30 startups: profiles rank differently; deterministic on repeat. Labelled Precision@5 = 0.417 over 5 manually labelled profiles (small set, unlabelled ≠ irrelevant — not a benchmark claim). Weights unchanged.
