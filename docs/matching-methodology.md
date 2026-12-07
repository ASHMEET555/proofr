# Matching methodology

Aagaz ranks **companies** (then shows their founders) with a fixed weighted sum. The score is **profile/company-context overlap**. It is not willingness to mentor, recruit, or reply.

Implementation: `src/lib/matching/score.ts`, `weights.ts`, `tokenize.ts`, `rank.ts`.

## Inputs

**Profile (`UserProfile`):** `skills`, `industries`, `locations`, `goals`, `cvText`, `facts` (kinds include `skill` and `experience`).

**Startup:** `description`, `industry`, `tags`, `hqCity`, `hqRegion`, `hiringNote`.

## Dimensions and weights

Verified in `MATCH_WEIGHTS`:

| Factor \(i\) | \(w_i\) | \(c_i\) definition |
| --- | --- | --- |
| Skills | 0.30 | Jaccard of skill tokens (skills + CV + skill facts) vs company corpus |
| Industry | 0.20 | 1 if profile industry list contains startup industry, else 0 |
| Token overlap | 0.15 | Jaccard of CV+facts tokens vs corpus |
| Career goals | 0.15 | Jaccard of goals + experience facts vs corpus |
| Location | 0.10 | 1 if any profile location is a substring of HQ/description, else 0 |
| Hiring | 0.10 | 1 if `hiring_note` is present, else 0 |

Weights sum to 1. Each \(c_i \in [0,1]\).

## Formula

\[
\text{score} = \sum_i w_i \cdot c_i
\]

Rounded with `Number(score.toFixed(4))` (four decimal places). Rank: score descending, then company name. UI chips list only factors with \(c_i > 0\), quoting overlapping strings.

**Normalization.** Jaccard is \(|A \cap B| / |A \cup B|\) on token sets (`tokenize.ts`). Industry and location are binary. Missing profile skills skip the skill term (partial stays 0). Empty token set skips token overlap. No hiring note → hiring 0.

## Why deterministic

The same profile + CSV must yield the same ranking in `npm run matching:examples` and Vitest. An LLM ranker would not be auditable against evidence rows.

## Worked example (hypothetical inputs, labelled)

This arithmetic uses **made-up** component scores so the multiplication is obvious. It is **not** a database result.

| Factor | \(c_i\) | \(w_i\) | \(w_i c_i\) |
| --- | --- | --- | --- |
| Skills | 0.50 | 0.30 | 0.1500 |
| Industry | 1.00 | 0.20 | 0.2000 |
| Token | 0.20 | 0.15 | 0.0300 |
| Goals | 0.00 | 0.15 | 0.0000 |
| Location | 1.00 | 0.10 | 0.1000 |
| Hiring | 0.00 | 0.10 | 0.0000 |
| **Total** | | | **0.4800** |

## Live examples (fictional Ananya Rao vs seeded directory)

From `npm run matching:examples` on this documentation pass. Profile: `data/samples/ananya-rao/`.

### Stronger overlap — Postman (0.3694)

| Factor | \(c_i\) | Contribution |
| --- | --- | --- |
| Skill | 0.1045 | 0.0313 |
| Industry | 1.0000 | 0.2000 |
| Token | 0.1045 | 0.0157 |
| Goal | 0.1489 | 0.0223 |
| Location | 1.0000 | 0.1000 |
| Hiring | 0 | 0 |

Chips quote REST APIs / API design, `developer-tools`, Bangalore. **Explanation:** shared industry + city + some API vocabulary — still well below 1.0 because skill Jaccard is modest.

### Weaker relative match — Hasura (0.3548)

Same profile. Industry and Bangalore still fire; skill/token/goal Jaccard is slightly lower (0.0833 / 0.0833 / 0.1154). **Why it ranks lower:** less token overlap with the company corpus, not because Hasura is “unwilling.”

A company in another industry with no location hit and no shared tokens can sit near **0**. That is a weak match: little overlap, not a character judgement.

## Evidence grounding

Chips quote strings from the profile and company text. Founder pages still show `evidence` URLs. Matching does **not** invent funding rounds or personal bios.

## Limitations

- Hiring weight is unused while `hiring_note` is empty in the seed.
- Token Jaccard is bag-of-words; it does not understand seniority.
- Thirty companies: ranks are relative to this sample only.
- Threshold “relevant” in product copy uses 0.5 in places; Ananya vs this sample tops out below 0.5 — honest overlap, not a marketing 90%.

## Future

Better career-fit features, hiring URLs, embeddings only if the set is large enough, never silent LLM ranking.

Short copy of the live numbers also lives in [matching_methodology.md](matching_methodology.md).
