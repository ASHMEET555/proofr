# Testing and validation

## Layout

| Layer | Tool | Isolation |
| --- | --- | --- |
| Unit / API | Vitest (`npm test`) | Temp SQLite per suite; not `data/aagaz.db` |
| E2E | Playwright (`npm run test:e2e`) | `data/e2e.db`; webServer `next start` on port **4173** |
| Lint | ESLint (`npm run lint`) | |
| Build | `npm run build` | |
| Dataset | `npm run data:report` | Reads configured DB / CSVs |
| Matching | `npm run matching:examples` | Fictional Ananya vs seed |

Playwright config: `playwright.config.ts`. Install browser: `npx playwright install chromium`.

## What is covered

| Area | Files |
| --- | --- |
| Schema / CSV / seed | `tests/unit/foundation.test.ts` |
| Profile + ingest | `ingest-profile.test.ts`, `profile-facts.test.ts` |
| Matching | `profile-matching.test.ts` |
| Email + grounding | `email.test.ts`, `email-grounding.test.ts` |
| Outreach security | `outreach-guard.test.ts`, `outreach-send.test.ts`, `outreach-api.test.ts` |
| E2E draft → approve → simulate | `tests/e2e/outreach.spec.ts` |

E2E must not point at the developer’s `data/aagaz.db`.

## Results from this documentation pass

Commands were executed in the repo (Windows, Node 24). **Do not reuse older numbers without re-running.**

| Check | Result | Details |
| --- | --- | --- |
| Unit tests | **Pass** | **58** tests, **9** files (`vitest run`) |
| Lint | **Fail** | **2** errors: `react-hooks/set-state-in-effect` in outreach hydrate and tracker client components |
| Production build | **Pass** | `next build` completed |
| E2E | **Not re-run in this pass** | Requires Chromium; last known suite is `tests/e2e/outreach.spec.ts`. Run `npm run test:e2e` locally |
| Data report | **Pass** | 30 startups, 61 founders, 237 evidence, 4 role emails |
| Matching examples | **Pass** | Postman **0.3694**, Hasura **0.3548** |

Lint failures are documented, not hidden. Application code was not changed solely to green the linter during this docs task.

## How to reproduce

```powershell
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
npm run data:report
npm run matching:examples
```
