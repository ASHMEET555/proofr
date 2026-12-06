# Matching methodology

Weights are fixed in code (`src/lib/matching/weights.ts`):

- skill 0.30
- industry 0.20
- token overlap 0.15
- goal 0.15
- location 0.10
- hiring 0.10

Each factor returns 0–1. The total is the weighted sum. If the profile lacks skills, the skill factor is 0. The UI shows only factors with a positive contribution and quotes the overlapping strings.

Regenerate examples:

```powershell
npm run matching:examples
```

## Worked examples

Sample profile: fictional **Ananya Rao** (`data/samples/ananya-rao/cv.txt`). Generated 2026-12-07.

### Example 1: Postman

Score: 0.3694

Arithmetic: skill: 0.1045 × 0.3 = 0.0313; industry: 1.0000 × 0.2 = 0.2000; token: 0.1045 × 0.15 = 0.0157; goal: 0.1489 × 0.15 = 0.0223; location: 1.0000 × 0.1 = 0.1000; hiring: 0.0000 × 0.1 = 0.0000

Factors: Skills: "REST APIs", "API design" | Industry: "developer-tools" | Background: developer, tools, api, platform, bangalore | Goals: apis, building, developer, tools, api | Location: "Bangalore"

### Example 2: Hasura

Score: 0.3548

Arithmetic: skill: 0.0833 × 0.3 = 0.0250; industry: 1.0000 × 0.2 = 0.2000; token: 0.0833 × 0.15 = 0.0125; goal: 0.1154 × 0.15 = 0.0173; location: 1.0000 × 0.1 = 0.1000; hiring: 0.0000 × 0.1 = 0.0000

Factors: Skills: "API design" | Industry: "developer-tools" | Background: developer, tools, api, team, bangalore | Goals: developer, tools, api, team, bangalore | Location: "Bangalore"