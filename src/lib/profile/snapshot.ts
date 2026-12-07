export const PROFILE_STORAGE_KEY = "aagaz_profile_v1";

export type ProfileSnapshot = {
  fullName: string | null;
  headline: string | null;
  goals: string[];
  skills: string[];
  industries: string[];
  locations: string[];
  facts: Array<{ kind: string; text: string; source: string; sortOrder: number }>;
};

export function persistProfileSnapshot(snapshot: ProfileSnapshot): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(snapshot));
}

export function persistFromUserProfile(profile: {
  fullName: string | null;
  headline: string | null;
  goals: string[];
  skills: string[];
  industries: string[];
  locations: string[];
  facts: Array<{ kind: string; text: string; source: string; sortOrder: number }>;
}): void {
  persistProfileSnapshot({
    fullName: profile.fullName,
    headline: profile.headline,
    goals: profile.goals.slice(0, 4),
    skills: profile.skills.slice(0, 10),
    industries: profile.industries.slice(0, 6),
    locations: profile.locations.slice(0, 4),
    facts: profile.facts.slice(0, 6).map((f) => ({ ...f, text: f.text.slice(0, 160) })),
  });
}