# Aagaz

**Evidence-based Indian startup founder discovery** with explainable matching and **grounded outreach drafts**. Founder inboxes cannot be emailed by default. Send mode is **simulation** unless you explicitly configure SMTP to your own test inbox.

Ananya Rao is a **fictional** demo profile for reviewers.

## Live demo

Deploy to Vercel from `main` (see [docs/deployment.md](docs/deployment.md)). After deploy, add your production URL here.

## Problem

Students and early-career engineers need **named people** at Indian technology companies and a **factual reason to write**—without buying a prospecting suite or risking unsolicited mail to founders.

## Product flow

1. **Landing** [`/`](http://localhost:3000/) — product introduction  
2. **Workspace** [`/dashboard`](http://localhost:3000/dashboard) — metrics and top matches  
3. [**My Profile**](http://localhost:3000/profile) — CV upload or sample, facts, preferences  
4. [**Discover**](http://localhost:3000/discover) — ranked founders with explanations  
5. [**Founder**](http://localhost:3000/founders) — evidence and draft email  
6. [**Outreach**](http://localhost:3000/outreach) — pipeline, notes, follow-ups, simulate send  
7. [**Data quality**](http://localhost:3000/data-quality) — dataset credibility  

## Features

- **30** sourced startups, **61** founders, **237** evidence rows (official websites)
- Weighted deterministic matching (not LLM rankings)
- Overlap / conservative templates with `assertGrounded` fact checks
- Outreach status machine; founder-address send **blocked**
- Playwright E2E + Vitest unit tests

## Screenshots

From `npm run test:e2e` → `docs/assets/`:

| Screen | File |
| --- | --- |
| Dashboard | [dashboard.png](docs/assets/dashboard.png) |
| Profile | [profile.png](docs/assets/profile.png) |
| Discover | [discover.png](docs/assets/discover.png) |
| Founder | [founder.png](docs/assets/founder.png) |
| Email editor | [email-editor.png](docs/assets/email-editor.png) |
| Outreach | [outreach.png](docs/assets/outreach.png) |
| Data quality | [data-quality.png](docs/assets/data-quality.png) |

## Stack

Next.js 16.5 · React 19 · TypeScript · Tailwind 4 · shadcn/ui · **`node:sqlite`** · Vitest · Playwright

Architecture: [docs/architecture.md](docs/architecture.md)

## Prerequisites

- **Node.js 22+** (developed on **24.22.1**; `node:sqlite` required)
- npm

## Local setup

```powershell
npm install
copy .env.example .env
npm run db:reset
npm run dev
```

Open http://localhost:3000

| Command | Purpose |
| --- | --- |
| `npm run db:reset` | Wipe DB, seed directory + empty profile/outreach |
| `npm run db:seed` | Refresh startup CSV only; keeps profile/outreach |
| `npm run data:report` | JSON quality stats |
| `npm run matching:examples` | Worked scoring examples |

## Environment

| Variable | Default | Notes |
| --- | --- | --- |
| `DATABASE_PATH` | `data/aagaz.db` | On Vercel → `/tmp/aagaz.db` when `VERCEL=1` |
| `OUTREACH_MODE` | `simulation` | Or `smtp` + allowlisted test email only |
| `ALLOWED_TEST_EMAIL` | empty | **Never** a founder address |

## Testing

```powershell
npm test
npm run lint
npm run build
npm run test:e2e
```

E2E uses isolated `data/e2e.db`.

## Deploy on Vercel

No separate API server. Set `OUTREACH_MODE=simulation`. Use Node **22+**.

See **[docs/deployment.md](docs/deployment.md)** for env vars, persistence limits, and merge-to-`main` steps.

**Note:** Vercel’s `/tmp` SQLite is ephemeral—**profile and drafts may reset** between cold starts. The **startup directory re-seeds from CSV** automatically.

## Submission

- **Tally form:** https://tally.so/r/KplXXz  
- **Copy/paste answers:** [docs/SUBMISSION.md](docs/SUBMISSION.md)  
- **Methodology (9 headings):** [docs/methodology.md](docs/methodology.md) or [docs/submission/Aagaz_Methodology.docx](docs/submission/Aagaz_Methodology.docx)  
- **Walkthrough:** [docs/walkthrough.md](docs/walkthrough.md)  
- **Costs:** [docs/cost_analysis.md](docs/cost_analysis.md)  
- Assignment brief: `Proofr _ Tech Internship Assignment Brief.docx`

## Known limitations

- 30 companies is the assignment **floor**, not market coverage  
- Most founder emails unknown; hiring notes empty in sample  
- Rule-based matching, not generative AI  
- Hosted demo on Vercel: non-persistent user data  

## License

MIT