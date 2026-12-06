import type { FounderRecord, StartupRecord } from "../founders/types";
import { overlapStrings, tokenize } from "../matching/tokenize";
import { startupRowFromRecord } from "../matching/startup-row";
import { scoreStartupDetailed } from "../matching/score";
import type { UserProfile } from "../profile/types";
import { MATCH_WEIGHTS } from "../matching/weights";

export type EmailOverlapFactor = "skill" | "token" | "hiring";

export type GenerationBundle = {
  profile: UserProfile;
  founder: FounderRecord;
  startup: StartupRecord;
  match: ReturnType<typeof scoreStartupDetailed>;
};

export function buildGenerationBundle(
  profile: UserProfile,
  founder: FounderRecord,
  startup: StartupRecord,
): GenerationBundle {
  const row = startupRowFromRecord(startup);
  const match = scoreStartupDetailed(profile, row);
  return { profile, founder, startup, match };
}

export function firedOverlapFactors(match: GenerationBundle["match"]): EmailOverlapFactor[] {
  const fired: EmailOverlapFactor[] = [];
  if (match.partials.skill > 0) fired.push("skill");
  if (match.partials.token > 0) fired.push("token");
  if (match.partials.hiring > 0) fired.push("hiring");
  return fired;
}

export function selectOverlapFactor(
  match: GenerationBundle["match"],
  variant: number,
): { factor: EmailOverlapFactor | null; unchanged: boolean } {
  const fired = firedOverlapFactors(match);
  if (fired.length === 0) return { factor: null, unchanged: false };
  if (fired.length === 1) {
    return { factor: fired[0], unchanged: variant > 0 };
  }
  const index = variant % fired.length;
  return { factor: fired[index], unchanged: false };
}

export function pickOverlapSkill(profile: UserProfile, startup: StartupRecord): string {
  const corpus = tokenize([startup.description, ...startup.tags].join(" "));
  const hits = overlapStrings(profile.skills, corpus);
  if (hits[0]) return hits[0];
  const skillFact = profile.facts.find((f) => f.kind === "skill");
  if (skillFact) return skillFact.text.split(/[,;]/)[0]?.trim() || profile.skills[0] || "my stack";
  return profile.skills[0] || "my stack";
}

export function pickStartupTag(startup: StartupRecord): string {
  return startup.tags[0] || startup.industry;
}

export function pickProjectFact(profile: UserProfile): string {
  const project = profile.facts.find((f) => f.kind === "project");
  if (project) return project.text;
  const experience = profile.facts.find((f) => f.kind === "experience");
  if (experience) return experience.text.split(".")[0] || experience.text;
  return profile.goals[0] || "recent work";
}

export function pickSharedTokens(profile: UserProfile, startup: StartupRecord): string {
  const row = startupRowFromRecord(startup);
  const corpus = tokenize([row.description, ...row.tags].join(" "));
  const profileTokens = tokenize(
    [profile.cvText ?? "", ...profile.facts.map((f) => f.text)].join(" "),
  );
  const shared = [...profileTokens].filter((t) => corpus.has(t));
  return shared.slice(0, 5).join(", ") || row.tags[0] || row.industry;
}

export function overlapLabelForFactor(
  factor: EmailOverlapFactor,
  profile: UserProfile,
  startup: StartupRecord,
): string {
  if (factor === "skill") return pickOverlapSkill(profile, startup);
  if (factor === "hiring") return "Hiring fit";
  return "Shared focus";
}

export function formatMatchArithmetic(match: Pick<GenerationBundle, "match">["match"]): string {
  return (Object.keys(MATCH_WEIGHTS) as Array<keyof typeof MATCH_WEIGHTS>)
    .map((factor) => {
      const partial = match.partials[factor];
      const weighted = partial * MATCH_WEIGHTS[factor];
      return `${factor}: ${partial.toFixed(4)} × ${MATCH_WEIGHTS[factor]} = ${weighted.toFixed(4)}`;
    })
    .join("; ");
}