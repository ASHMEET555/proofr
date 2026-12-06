export type GoalKind = "internship" | "new_grad" | "switch" | "learn";

export const EMAIL_DENYLIST = [
  "we met",
  "mutual friend",
  "alumni",
  "congratulations on",
  "congrats on",
  "saw your post",
  "recent funding round",
] as const;

export const GENERATION_NOTICE =
  "Generated from your saved profile and sourced company information. Review every sentence before sending.";

export const GLUE_FRAGMENTS = [
  "Hi ",
  ",\n\nI am ",
  ". I am writing because ",
  ".\n\n",
  "\n\nWould you be open to a 15-minute conversation about ",
  "?\n\nThank you,\n\n",
  "I have been learning about ",
  ". ",
  "Introduction — ",
  " and ",
  " — ",
  " interested in ",
] as const;

export const ASK_PHRASES: Record<GoalKind, string> = {
  internship: "internship opportunities on your team",
  new_grad: "what you look for in a new graduate engineer",
  switch: "how people with my background join the team",
  learn: "how you think about {industry}",
};

export function detectGoalKind(goals: string[]): GoalKind {
  const text = goals.join(" ").toLowerCase();
  if (text.includes("intern")) return "internship";
  if (text.includes("new grad") || text.includes("graduate")) return "new_grad";
  if (text.includes("switch") || text.includes("background")) return "switch";
  return "learn";
}

export function askPhrase(goals: string[], industry: string): string {
  const kind = detectGoalKind(goals);
  return ASK_PHRASES[kind].replace("{industry}", industry);
}