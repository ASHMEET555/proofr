# Aagaz documentation

Read in this order: product → run → architecture → data → matching → outreach safety → implementation → test → deploy.

Ananya Rao is a **fictional** demo profile. Live demo: [https://aagaz-three.vercel.app](https://aagaz-three.vercel.app). Root landing: [README.md](../README.md).

## Start here

| Step | Document |
| --- | --- |
| What the product is | [../README.md](../README.md) |
| Click-through | [walkthrough.md](walkthrough.md) |
| Local install | [../README.md](../README.md#setup) and [deployment.md](deployment.md) |
| Paste-ready nine headings | [methodology.md](methodology.md) |
| Word export | [submission/README.md](submission/README.md) |

## Product overview

- [Walkthrough](walkthrough.md) — screens and oral answers
- [Methodology](methodology.md) — approach through limitations
- [Cost analysis](cost_analysis.md)

## Architecture and design

- [architecture.md](architecture.md) — request path, ER, ingest, matching, send guard
- [system-design.md](system-design.md) — module I/O, files, tests
- [project-structure.md](project-structure.md) — directories by responsibility

## Data, matching, extraction

- [data-sourcing.md](data-sourcing.md) — CSV, evidence, email labels
- [matching-methodology.md](matching-methodology.md) — formula, examples, limits
- [matching_methodology.md](matching_methodology.md) — short pointer to the same numbers
- [profile-extraction.md](profile-extraction.md) — PDF/DOCX/TXT pipeline

## API, database, ops

- [api-reference.md](api-reference.md) — pages and Route Handlers
- [architecture.md](architecture.md#database-er-diagram) — schema
- [deployment.md](deployment.md) — Vercel, `/tmp`, env
- [testing.md](testing.md) — Vitest, Playwright, live results

## Submission

- [SUBMISSION.md](SUBMISSION.md)
- [e2e_validation.md](e2e_validation.md)
- Assignment brief: `Proofr _ Tech Internship Assignment Brief.docx` (repo root)

## Demo video

- [GIF (README)](assets/aagaz-demo.gif)
- [Full recording (MP4)](assets/aagaz-demo.mp4)

## Screenshots

| File | Screen |
| --- | --- |
| [assets/dashboard.png](assets/dashboard.png) | `/dashboard` |
| [assets/profile.png](assets/profile.png) | `/profile` |
| [assets/discover.png](assets/discover.png) | `/discover` |
| [assets/founder.png](assets/founder.png) | `/founders/[id]` |
| [assets/email-editor.png](assets/email-editor.png) | `/outreach/[id]` |
| [assets/outreach.png](assets/outreach.png) | `/outreach` |
| [assets/data-quality.png](assets/data-quality.png) | `/data-quality` |

Design references under `docs/design-references/` are research images, not product screenshots.

## Working notes (not the product story)

`progress.md`, `implementation_plan.md`, `frontend_redesign_research.md` are process notes. Prefer the documents in the tables above for reviewers.
