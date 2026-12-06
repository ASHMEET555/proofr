# Matching methodology

Weights are fixed in code (`src/lib/matching/weights.ts`):

- skill 0.30
- industry 0.20
- token overlap 0.15
- goal 0.15
- location 0.10
- hiring 0.10

Each factor returns 0–1. The total is the weighted sum. If the profile lacks skills, the skill factor is 0. The UI shows only factors with a positive contribution and quotes the overlapping strings.

Regenerate the two worked examples below:

```powershell
npm run matching:examples
```

Paste the script output under **Worked examples**.

## Worked examples

<!-- BEGIN:generated-examples -->
Run `npm run matching:examples` and paste the two blocks here before submission.
<!-- END:generated-examples -->