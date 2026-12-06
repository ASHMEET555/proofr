export const MATCH_WEIGHTS = {
  skill: 0.3,
  industry: 0.2,
  token: 0.15,
  goal: 0.15,
  location: 0.1,
  hiring: 0.1,
} as const;

export type MatchFactor = keyof typeof MATCH_WEIGHTS;