# Project structure

Responsibility-oriented tree. Omits `node_modules`, `.next`, `.git`, secrets, and generated Playwright `test-results`.

```text
.
├── README.md
├── LICENSE                    # MIT
├── package.json
├── next.config.ts             # CSV + schema tracing for Vercel
├── playwright.config.ts
├── vitest.config.ts
├── .env.example
├── data/
│   ├── startups.csv
│   ├── founders.csv
│   ├── sources.csv
│   ├── QUALITY.md
│   └── samples/ananya-rao/
├── docs/                      # This documentation set
├── scripts/                   # db-seed, data-report, matching-examples, …
├── tests/
│   ├── unit/                  # Vitest
│   └── e2e/                   # Playwright
└── src/
    ├── app/
    │   ├── (marketing)/page.tsx
    │   ├── (workspace)/       # dashboard, profile, discover, founders, outreach, data-quality
    │   ├── api/profile/       # CRUD, cv, sample, paste, facts, hydrate
    │   ├── api/outreach/      # create, patch, send, hydrate
    │   └── globals.css
    ├── components/            # UI, workspace nav, hydrate clients
    └── lib/
        ├── db/                # connection, schema.sql, seed, report
        ├── ingest/            # CSV + scrape adapters (adapters not a live fill)
        ├── profile/
        ├── matching/
        ├── email/
        ├── outreach/
        ├── founders/
        ├── config.ts
        └── config-outreach.ts
```

## Directories

| Path | Belongs here |
| --- | --- |
| `src/app` | Routes only: pages, layouts, Route Handlers |
| `src/components` | Shared UI (cards, tracker, draft button, hydrate) |
| `src/lib/db` | SQLite open, schema, seed, counts |
| `src/lib/ingest` | CSV parse/validate; optional HTML adapters |
| `src/lib/profile` | Extract, structure, repository, cookies |
| `src/lib/matching` | Weights, Jaccard, rank |
| `src/lib/email` | Templates, grounding |
| `src/lib/outreach` | Status, send, guard |
| `src/lib/founders` | Founder bundle reads |
| `data/` | Committed sample + demo CV |
| `tests/` | Isolated DBs; e2e uses `data/e2e.db` |
| `scripts/` | Operator CLI (`tsx`) |
| `docs/` | Reviewer documentation |

`data/aagaz.db` is local runtime state (gitignored). Do not commit `.env`.
