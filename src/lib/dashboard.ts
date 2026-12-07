import { getDb, numberValue } from "./db/connection";
import { listAllFounders } from "./founders/repository";
import { rankStartups } from "./matching/rank";
import { getUserProfile } from "./profile/repository";

export const RELEVANT_SCORE_THRESHOLD = 0.5;

export function dashboardCounts() {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const scalar = (sql: string, ...params: string[]) =>
    numberValue(db.prepare(sql).get(...params)?.n);

  return {
    startups: scalar("SELECT COUNT(*) AS n FROM startups"),
    founders: scalar("SELECT COUNT(*) AS n FROM founders"),
    drafts: scalar("SELECT COUNT(*) AS n FROM outreach"),
    approved: scalar("SELECT COUNT(*) AS n FROM outreach WHERE status = 'approved'"),
    testSent: scalar("SELECT COUNT(*) AS n FROM outreach WHERE status = 'test_sent'"),
    followUpsDue: scalar(
      `SELECT COUNT(*) AS n FROM outreach
       WHERE follow_up_on IS NOT NULL AND follow_up_on <= ?
         AND status IN ('follow_up_planned', 'contacted_manual')`,
      today,
    ),
  };
}

export function profileCompletion(profile: ReturnType<typeof getUserProfile>) {
  if (!profile) return { percent: 0, missing: ["Name", "Headline", "Skills", "Profile facts", "Industries", "Career goal", "Location preferences"] };
  const checks: Array<[string, boolean]> = [
    ["Name", Boolean(profile.fullName?.trim())],
    ["Headline", Boolean(profile.headline?.trim())],
    ["Skills", profile.skills.length > 0],
    ["Profile facts", profile.facts.length > 0],
    ["Industries", profile.industries.length > 0],
    ["Career goal", profile.goals.length > 0],
    ["Location preferences", profile.locations.length > 0],
  ];
  const done = checks.filter(([, ok]) => ok).length;
  return { percent: Math.round((done / checks.length) * 100), missing: checks.filter(([, ok]) => !ok).map(([label]) => label) };
}

export function topFounderMatches(limit = 5) {
  const profile = getUserProfile();
  if (!profile) return { profile: null, relevant: 0, top: [] as Array<ReturnType<typeof shape>> };

  const ranked = rankStartups(profile);
  const relevant = ranked.filter((row) => row.score >= RELEVANT_SCORE_THRESHOLD).length;
  const founders = listAllFounders();
  const top: ReturnType<typeof shape>[] = [];
  for (const row of ranked) {
    const people = founders.filter((founder) => founder.startupId === row.startup.id);
    for (const founder of people) {
      top.push({ ...shape(founder.name, founder.id, row), role: founder.role, location: row.startup.hqCity });
      if (top.length >= limit) {
        return { profile, relevant, top };
      }
    }
  }
  return { profile, relevant, top };
}

function shape(
  founderName: string,
  founderId: string,
  row: ReturnType<typeof rankStartups>[number],
) {
  return {
    founderId,
    founderName,
    startupName: row.startup.name,
    industry: row.startup.industry,
    score: row.score,
    chips: row.chips,
    role: null as string | null,
    location: row.startup.hqCity,
  };
}