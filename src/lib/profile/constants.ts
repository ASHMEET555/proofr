export const LOCAL_PROFILE_ID = "local-user";

export const SECTION_HEADINGS: Record<string, Array<{ pattern: RegExp; kind: string }>> = {
  education: [{ pattern: /^education$/i, kind: "education" }],
  experience: [
    { pattern: /^experience$/i, kind: "experience" },
    { pattern: /^work experience$/i, kind: "experience" },
  ],
  skills: [
    { pattern: /^skills$/i, kind: "skill" },
    { pattern: /^technical skills$/i, kind: "skill" },
  ],
  projects: [{ pattern: /^projects?$/i, kind: "project" }],
  interests: [{ pattern: /^interests?$/i, kind: "interest" }],
  achievements: [{ pattern: /^achievements?$/i, kind: "achievement" }],
};

export const ALL_SECTION_RULES = Object.values(SECTION_HEADINGS).flat();