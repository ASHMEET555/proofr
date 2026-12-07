# Proofr submission pack — copy/paste reference

**Form:** https://tally.so/r/KplXXz  
**Repo:** https://github.com/ASHMEET555/proofr  
**Methodology (Word):** `docs/submission/Aagaz_Methodology.docx` → upload to Google Docs  
**Live demo:** *(add your Vercel URL after deploy)*

---

## Dataset summary (from `npm run data:report`)

| Metric | Value |
| --- | --- |
| Startups | **30** |
| Founders | **61** |
| Evidence rows | **237** |
| Official websites | **30** |
| Publicly confirmed emails | **4** (role inboxes only) |
| Personal emails | **0** |
| Inferred emails | **0** |
| Unknown / none | **57** |
| Hiring notes | **0** |
| Evidence coverage | **100%** startups and founders |

Role inboxes on official pages: `support@upstox.com`, `press@unacademy.com`, `india@kissflow.com`, `press@mydukaan.io`.

---

## Data sourcing (short)

- Indian technology companies included only when an **official company page** names a person and role and supports an **India HQ or founding office**.
- Facts stored with **evidence URLs** in `data/sources.csv` and the `evidence` table.
- No fabricated emails, hiring claims, or founder relationships.
- News sites and directories were **not** used as primary fact sources.

---

## Email methodology (short)

- Addresses only if **printed on the company website**.
- **MX / DNS** checks confirm domain mail exchangers; they do **not** prove a mailbox exists.
- No LinkedIn scraping, no SMTP mailbox probing.
- Labels: publicly_confirmed, domain_valid, inferred, unverified, invalid, unknown — never “verified deliverable”.

**Estimated cost per 1,000 founders (this project):** **$0** paid APIs; ~8–12 hours manual research for ~30 companies. Commercial benchmarks (Hunter, ZeroBounce, NeverBounce, Apollo): typically **$0.01–$0.10+ per credit** on published plans — verify before purchase (researched ~Dec 2026).

---

## Product summary

**Aagaz** — evidence-backed founder discovery and grounded outreach for people exploring **Indian startups**.

**Flow:** Landing `/` → Workspace `/dashboard` → Profile → Discover → Founder → Draft → Outreach (simulate send) → Data quality.

**Safety:** Founder inboxes blocked on send; default **simulation**; `test_sent` only via approved send path.

---

## Technology

Next.js 16.5, React 19, TypeScript, Tailwind 4, shadcn/ui, `node:sqlite`, Vitest (58 tests), Playwright E2E.

Matching weights: skill **0.30**, industry **0.20**, token **0.15**, goal **0.15**, location **0.10**, hiring **0.10**.

---

## Documents checklist

- [ ] `README.md`
- [ ] `docs/methodology.md` (9 headings) → Google Doc
- [ ] `docs/cost_analysis.md`
- [ ] `docs/walkthrough.md`
- [ ] `docs/e2e_validation.md`
- [ ] `docs/architecture.md`
- [ ] `docs/matching_methodology.md`
- [ ] `research/*.md`
- [ ] `data/QUALITY.md`, `data/quality_report.json`
- [ ] Screenshots in `docs/assets/`
- [ ] Assignment DOCX in repo root

---

## Google Docs steps

1. Upload `docs/submission/Aagaz_Methodology.docx` to Google Drive.
2. Open with Google Docs.
3. Share → **Anyone with the link** → Viewer.
4. Paste link in Tally.

Regenerate Word file: `npm run docs:methodology-docx`

---

## Manual actions before you submit

1. Merge `feat/aagaz-data-ingestion` (and UI branches) into **`main`** and push.
2. Deploy on Vercel; paste **production URL** in Tally and README.
3. Publish Google Doc methodology link.
4. Run locally: `npm test`, `npm run build`, `npm run test:e2e` (optional refresh screenshots).
5. Submit Tally — **you** submit; agent does not.