import type { EmailOverlapFactor } from "./facts";
import {
  buildGenerationBundle,
  pickOverlapSkill,
  pickProjectFact,
  pickSharedTokens,
  pickStartupTag,
  selectOverlapFactor,
  type GenerationBundle,
} from "./facts";
import type { FounderRecord, StartupRecord } from "../founders/types";
import type { UserProfile } from "../profile/types";
import { askPhrase, GENERATION_NOTICE } from "./templates";
import { assertGrounded, containsEmailAddress, containsDenylistedClaim } from "./grounding";

const PREFIXES = /^(mr|ms|mrs|dr)\.?\s+/i;

export function firstNameFromPerson(name: string): string {
  const trimmed = name.trim();
  const withoutPrefix = trimmed.replace(PREFIXES, "").trim();
  const first = withoutPrefix.split(/\s+/)[0]?.trim();
  if (first) return first;
  return trimmed || "there";
}

export function descriptionExcerpt(description: string, max = 240): string {
  const clean = stripEmailAddresses(description.trim());
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max);
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace < 40) return slice.trim();
  return slice.slice(0, lastSpace).trim();
}

function stripEmailAddresses(text: string): string {
  return text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, " ").replace(/\s+/g, " ").trim();
}

export function resolveHeadline(profile: UserProfile): string {
  if (profile.headline?.trim()) {
    const cleaned = stripEmailAddresses(profile.headline.trim());
    if (cleaned) return cleaned;
  }
  const education = profile.facts.find((f) => f.kind === "education");
  if (education?.text.trim()) {
    const cleaned = stripEmailAddresses(education.text.trim());
    if (cleaned) return cleaned;
  }
  const industry = profile.industries[0] ?? "technology";
  return `someone exploring ${industry}`;
}

export type RenderedEmail = {
  templateId: "overlap" | "conservative";
  overlapFactor: EmailOverlapFactor | null;
  subject: string;
  body: string;
  usedFactTexts: string[];
  usedFactIds: string[];
  unchangedFromPreviousVariant: boolean;
};

function collectProfileFactIds(profile: UserProfile, texts: string[]): string[] {
  const ids: string[] = [];
  for (const fact of profile.facts) {
    if (texts.some((text) => text && fact.text.includes(text))) {
      ids.push(fact.id);
    }
  }
  for (const skill of profile.skills) {
    if (texts.includes(skill)) {
      const skillFact = profile.facts.find((f) => f.kind === "skill" && f.text.includes(skill));
      if (skillFact && !ids.includes(skillFact.id)) ids.push(skillFact.id);
    }
  }
  if (profile.headline && texts.includes(profile.headline)) {
    ids.push("headline");
  }
  return ids;
}

function overlapSentence(
  factor: EmailOverlapFactor,
  bundle: GenerationBundle,
): { sentence: string; facts: string[] } {
  const { profile, startup } = bundle;
  if (factor === "skill") {
    const skill = pickOverlapSkill(profile, startup);
    const tag = pickStartupTag(startup);
    return {
      sentence: `your team works on ${tag} and I have been building with ${skill}`,
      facts: [skill, tag],
    };
  }
  if (factor === "token") {
    const project = pickProjectFact(profile);
    const shared = pickSharedTokens(profile, startup);
    return {
      sentence: `I built ${project}, which sits next to what ${startup.name} does (${shared})`,
      facts: [project, startup.name, shared],
    };
  }
  const hiring = startup.hiringNote!;
  const skill = pickOverlapSkill(profile, startup);
  return {
    sentence: `${startup.name} lists ${hiring}, and that matches my work in ${skill}`,
    facts: [startup.name, hiring, skill],
  };
}

export function renderEmail(
  profile: UserProfile,
  founder: FounderRecord,
  startup: StartupRecord,
  variant: number,
): RenderedEmail {
  const bundle = buildGenerationBundle(profile, founder, startup);
  const userFirst = firstNameFromPerson(stripEmailAddresses(profile.fullName ?? "Candidate"));
  const founderFirst = firstNameFromPerson(founder.name);
  const headline = resolveHeadline(profile);
  const excerpt = descriptionExcerpt(startup.description);
  const ask = stripEmailAddresses(askPhrase(profile.goals, startup.industry));
  const fullName = stripEmailAddresses(profile.fullName?.trim() || "Unknown") || "Unknown";

  const { factor, unchanged } = selectOverlapFactor(bundle.match, variant);
  const overlapFactors = [
    bundle.match.partials.skill > 0,
    bundle.match.partials.token > 0,
    bundle.match.partials.hiring > 0,
  ].filter(Boolean).length;

  if (!factor) {
    const usedFactTexts = [founderFirst, userFirst, fullName, headline, startup.name, excerpt, GENERATION_NOTICE];
    const subject = `Introduction — ${userFirst} and ${startup.name}`;
    const body = [
      `Hi ${founderFirst},`,
      "",
      `I am ${fullName}, ${headline}. I have been learning about ${startup.name}. ${excerpt}`,
      "",
      `Would you be open to a 15-minute conversation?`,
      "",
      `Thank you,`,
      "",
      userFirst,
      "",
      GENERATION_NOTICE,
    ].join("\n");
    assertEmailSafety(body);
    const usedFactIds = collectProfileFactIds(profile, usedFactTexts);
    assertGrounded(body, usedFactTexts, [...emailTemplateGlue()]);
    return {
      templateId: "conservative",
      overlapFactor: null,
      subject,
      body,
      usedFactTexts,
      usedFactIds,
      unchangedFromPreviousVariant: false,
    };
  }

  const overlap = overlapSentence(factor, bundle);
  const sentence = stripEmailAddresses(overlap.sentence);
  const facts = overlap.facts.map(stripEmailAddresses);
  const overlapLabel =
    factor === "skill" ? pickOverlapSkill(profile, startup) : factor === "hiring" ? "Hiring fit" : "Shared focus";
  const usedFactTexts = [
    founderFirst,
    userFirst,
    fullName,
    headline,
    sentence,
    excerpt,
    ask,
    startup.name,
    GENERATION_NOTICE,
    ...facts,
  ];
  const subject = `${overlapLabel} — ${userFirst} interested in ${startup.name}`;
  const body = [
    `Hi ${founderFirst},`,
    "",
    `I am ${fullName}, ${headline}. I am writing because ${sentence}.`,
    "",
    excerpt,
    "",
    `Would you be open to a 15-minute conversation about ${ask}?`,
    "",
    `Thank you,`,
    "",
    userFirst,
    "",
    GENERATION_NOTICE,
  ].join("\n");

  assertEmailSafety(body);
  const usedFactIds = collectProfileFactIds(profile, usedFactTexts);
  assertGrounded(body, usedFactTexts, [...emailTemplateGlue()]);

  return {
    templateId: "overlap",
    overlapFactor: factor,
    subject,
    body,
    usedFactTexts,
    usedFactIds,
    unchangedFromPreviousVariant: unchanged && overlapFactors === 1,
  };
}

export function emailTemplateGlue() {
  return [
    "Hi ",
    ",\n\nI am ",
    ", ",
    ". I am writing because ",
    ". I have been learning about ",
    ". ",
    ".\n\n",
    "\n\nWould you be open to a 15-minute conversation about ",
    "?\n\nThank you,\n\n",
    "\n\nWould you be open to a 15-minute conversation?\n\nThank you,\n\n",
    GENERATION_NOTICE,
  ];
}

function assertEmailSafety(body: string) {
  if (containsEmailAddress(body)) {
    throw new Error("Generated email must not contain email addresses.");
  }
  if (containsDenylistedClaim(body)) {
    throw new Error("Generated email contains a denylisted relationship claim.");
  }
}