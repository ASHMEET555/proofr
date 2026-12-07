# Matching methodology (short)

Canonical write-up with formula, hypothetical arithmetic, and live Ananya examples: **[matching-methodology.md](matching-methodology.md)**.

Weights in `src/lib/matching/weights.ts`: skill 0.30, industry 0.20, token 0.15, goal 0.15, location 0.10, hiring 0.10. Each factor 0–1. Total = weighted sum. Missing inputs contribute 0. UI chips quote overlapping strings.

```powershell
npm run matching:examples
```

Live (fictional Ananya Rao, this documentation pass): Postman **0.3694**, Hasura **0.3548**. Hiring contribution 0 because the seed has no `hiring_note`.
