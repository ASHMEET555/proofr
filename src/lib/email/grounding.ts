import { EMAIL_DENYLIST } from "./templates";

export function normalizeResidual(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

export function assertGrounded(
  body: string,
  usedFactTexts: string[],
  glueFragments: string[],
): void {
  let remaining = body;
  const facts = [...usedFactTexts].filter((text) => text.trim().length > 0).sort((a, b) => b.length - a.length);
  for (const fact of facts) {
    remaining = remaining.split(fact).join("");
  }
  const glue = [...glueFragments].filter((text) => text.trim().length > 0).sort((a, b) => b.length - a.length);
  for (const fragment of glue) {
    remaining = remaining.split(fragment).join("");
  }
  if (normalizeResidual(remaining).length > 0) {
    throw new Error(`Ungrounded email content remains: "${remaining.trim()}"`);
  }
}

export function containsEmailAddress(text: string): boolean {
  return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text);
}

export function containsDenylistedClaim(text: string): boolean {
  const lower = text.toLowerCase();
  return EMAIL_DENYLIST.some((phrase) => lower.includes(phrase));
}