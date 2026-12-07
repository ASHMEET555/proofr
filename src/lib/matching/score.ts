import type { UserProfile } from "../profile/types";
import { jaccard, overlapStrings, tokenize } from "./tokenize";
import type { MatchChip, StartupRow } from "./types";
import { MATCH_WEIGHTS, type MatchFactor } from "./weights";

function startupCorpus(startup: StartupRow): Set<string> {
  return tokenize([startup.description, startup.industry, ...startup.tags].join(" "));
}

function profileSkillTokens(profile: UserProfile): Set<string> {
  const parts = [profile.skills.join(" "), profile.cvText ?? ""];
  for (const fact of profile.facts) {
    if (fact.kind === "skill") parts.push(fact.text);
  }
  return tokenize(parts.join(" "));
}

function profileGoalText(profile: UserProfile): string {
  return [...profile.goals, ...profile.facts.filter((f) => f.kind === "experience").map((f) => f.text)].join(
    " ",
  );
}

function locationHit(profile: UserProfile, startup: StartupRow): string[] {
  const hay = [startup.hqCity, startup.hqRegion, startup.description]
    .filter((v): v is string => Boolean(v))
    .join(" ")
    .toLowerCase();
  return profile.locations.filter((loc) => hay.includes(loc.toLowerCase()));
}

export type StartupScore = {
  score: number;
  chips: MatchChip[];
  partials: Record<MatchFactor, number>;
};

export function scoreStartupDetailed(profile: UserProfile, startup: StartupRow): StartupScore {
  const chips: MatchChip[] = [];
  const partials = {
    skill: 0,
    industry: 0,
    token: 0,
    goal: 0,
    location: 0,
    hiring: 0,
  } satisfies Record<MatchFactor, number>;
  let score = 0;
  const corpus = startupCorpus(startup);

  const add = (factor: MatchFactor, partial: number, label: string, detail: string) => {
    partials[factor] = partial;
    if (partial <= 0) return;
    score += partial * MATCH_WEIGHTS[factor];
    chips.push({ factor, label, detail });
  };

  if (profile.skills.length > 0) {
    const skillTokens = profileSkillTokens(profile);
    const { score: skillScore, shared } = jaccard(skillTokens, corpus);
    const quoted = overlapStrings(profile.skills, corpus).slice(0, 4);
    const detail = quoted.length > 0 ? quoted.map((s) => `"${s}"`).join(", ") : shared.slice(0, 4).join(", ");
    add("skill", skillScore, "Skills", detail || "overlap in description");
  }

  if (profile.industries.length > 0) {
    const hit = profile.industries.includes(startup.industry as (typeof profile.industries)[number]);
    add("industry", hit ? 1 : 0, "Industry", hit ? `"${startup.industry}"` : "");
  }

  const profileTokens = tokenize(
    [profile.cvText ?? "", ...profile.facts.map((f) => f.text)].join(" "),
  );
  if (profileTokens.size > 0) {
    const { score: tokenScore, shared } = jaccard(profileTokens, corpus);
    add("token", tokenScore, "Background", shared.slice(0, 5).join(", ") || "shared terms");
  }

  if (profile.goals.length > 0 || profile.facts.some((f) => f.kind === "experience")) {
    const goals = tokenize(profileGoalText(profile));
    const { score: goalScore, shared } = jaccard(goals, corpus);
    add("goal", goalScore, "Goals", shared.slice(0, 5).join(", ") || "goal overlap");
  }

  if (profile.locations.length > 0) {
    const hits = locationHit(profile, startup);
    add("location", hits.length > 0 ? 1 : 0, "Location", hits.map((h) => `"${h}"`).join(", "));
  }

  if (startup.hiringNote) {
    add("hiring", 1, "Hiring", `"${startup.hiringNote.slice(0, 80)}"`);
  }

  return { score: Number(score.toFixed(4)), chips, partials };
}

export function dataCoverage(startup: StartupRow): { coverage: number; missing: string[] } {
  const checks: Array<[string, boolean]> = [
    ["description", startup.description.trim().length >= 40],
    ["industry", Boolean(startup.industry)],
    ["location", Boolean(startup.hqCity || startup.hqRegion)],
    ["tags", startup.tags.length > 0],
    ["hiring information", Boolean(startup.hiringNote)],
  ];
  const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
  return { coverage: Math.round(((checks.length - missing.length) / checks.length) * 100) / 100, missing };
}

export function scoreStartup(profile: UserProfile, startup: StartupRow): { score: number; chips: MatchChip[] } {
  const result = scoreStartupDetailed(profile, startup);
  return { score: result.score, chips: result.chips };
}