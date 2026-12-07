# Deploying Aagaz on Vercel

Aagaz is **already deployed**. Observed production URL: **https://aagaz-three.vercel.app**

Aagaz is a **Next.js App Router** app with a **SQLite** database (`node:sqlite`). There is no separate backend service—the Route Handlers and Server Components talk to SQLite directly.

**Local:** `DATABASE_PATH` defaults to `data/aagaz.db` (persistent on disk). **Hosted:** `VERCEL=1` forces `/tmp/aagaz.db`. That file is **ephemeral** and **not shared** across Fluid lambdas. Do not describe the Vercel demo as a persistent multi-user database. The UI restores profile/drafts from a browser snapshot when `/tmp` is empty.

## CSV files on Vercel

`next.config.ts` sets `outputFileTracingIncludes` so `data/startups.csv`, `founders.csv`, `sources.csv`, and `schema.sql` ship with each serverless function. Without that, auto-seed throws `missing file startups.csv` (digest 27275480).

## What works on Vercel

- UI, matching, email templates, outreach APIs
- **Startup directory** (30 companies) auto-loaded from committed `data/*.csv` on first request if the DB is missing or empty
- **Simulation send** (`OUTREACH_MODE=simulation`)

## Important limitations on Vercel

| Topic | Behavior |
| --- | --- |
| Database file | Defaults to `/tmp/aagaz.db` when `VERCEL=1` |
| Persistence | `/tmp` is **ephemeral**. Profile, drafts, and outreach may **reset** on cold starts or new instances |
| Demo | Fine for reviewers; **not** multi-user production |
| Local dev | Use `data/aagaz.db` (persistent) |

For a persistent hosted demo, use a always-on VM (Railway, Fly.io, a VPS) with `DATABASE_PATH=data/aagaz.db`, or add Turso/Postgres later.

## Vercel project settings

1. Import the GitHub repo `ASHMEET555/proofr`.
2. **Framework:** Next.js (auto-detected).
3. **Node.js version:** 22.x or 24.x (Project Settings → General). `node:sqlite` requires a current Node runtime.
4. **Build command:** `npm run build` (default).
5. **Install command:** `npm install` (default).

## Environment variables

Set in Vercel → Settings → Environment Variables:

| Variable | Production value | Notes |
| --- | --- | --- |
| `OUTREACH_MODE` | `simulation` | Required for safe public demo |
| `ALLOWED_TEST_EMAIL` | *(empty)* | Or your own inbox if you enable SMTP later |
| `DATABASE_PATH` | omit on Vercel | App **always** uses `/tmp/aagaz.db` on Vercel. Do not set `data/aagaz.db` — `/var/task` is read-only |
| `AAGAZ_AUTO_SEED` | `1` on Vercel only (automatic) | Set to `1` locally to mimic Vercel auto CSV seed |
| `SMTP_*` | leave empty | Not needed for simulation |

Do **not** set `ALLOWED_TEST_EMAIL` to any founder address from the dataset.

## Deploy steps

```powershell
# After merging to main on GitHub:
# Vercel → New Project → Import proofr → Deploy
```

Or with Vercel CLI:

```powershell
npm i -g vercel
cd "e:\lets get hired\Assignments\proofr"
vercel --prod
```

## Post-deploy smoke test

1. Open `/` — landing page loads.
2. **Open workspace** → `/dashboard` shows startup/founder counts.
3. `/profile` → load Ananya Rao sample → save.
4. `/discover` → founder list renders.
5. `/data-quality` → **30** startups.

## Redeploy

Push the branch Vercel is connected to (typically `main`). This documentation branch is **not** merged by the docs task.

```powershell
# Only when you intend to ship:
git checkout main
git pull origin main
# merge the feature you want, then:
git push origin main
```

Vercel rebuilds on that push. Confirm Node 22+ and `OUTREACH_MODE=simulation`. Do not set `DATABASE_PATH=data/aagaz.db` on Vercel.