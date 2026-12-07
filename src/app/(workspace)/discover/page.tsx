import Link from "next/link";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DraftEmailButton } from "@/components/draft-email-button";
import { INDUSTRIES } from "@/lib/ingest/constants";
import { listAllFounders } from "@/lib/founders/repository";
import { rankStartups } from "@/lib/matching/rank";
import { getUserProfile } from "@/lib/profile/repository";
import { getOutreachByFounderId } from "@/lib/outreach/repository";
export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
function param(v: string | string[] | undefined) { return Array.isArray(v) ? v[0] : v; }
function initials(n: string) { return n.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function DiscoverPage({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const profile = getUserProfile();
  const industry = param(params.industry); const query = param(params.q); const location = param(params.location);
  const hiringOnly = param(params.hiring) === "1";
  const minScore = Math.min(1, Math.max(0, Number(param(params.min) ?? "0") || 0));
  const allFounders = listAllFounders();
  const foundersByStartup = new Map<string, typeof allFounders>();
  for (const f of allFounders) { const l = foundersByStartup.get(f.startupId) ?? []; l.push(f); foundersByStartup.set(f.startupId, l); }
  const locations = [...new Set(allFounders.map(() => null))]; void locations;
  let ranked = profile ? rankStartups(profile, { industry, query, hiringOnly, minScore, location }) : [];
  // Founder-name search: keep startups whose founder matches, preserving rank order
  if (query && profile) {
    const q = query.trim().toLowerCase();
    const startupMatch = new Set(ranked.map(r => r.startup.id));
    const founderHit = new Set(allFounders.filter(f => f.name.toLowerCase().includes(q)).map(f => f.startupId));
    if (founderHit.size) ranked = ranked.filter(r => startupMatch.has(r.startup.id) && (founderHit.has(r.startup.id) || `${r.startup.name} ${r.startup.description}`.toLowerCase().includes(q)));
  }
  const startupLocations = [...new Set(rankStartups(profile ?? { id: "x", fullName: null, headline: null, cvText: null, cvFilename: null, goals: [], skills: [], industries: [], locations: [], updatedAt: null, facts: [] }).map(r => r.startup.hqCity).filter(Boolean))] as string[];
  const results = ranked.flatMap((row, idx) => (foundersByStartup.get(row.startup.id) ?? []).map(founder => ({ founder, row, rank: idx + 1 })));
  const scoreLabel = (s: number) => s >= 0.5 ? "Strong match" : s >= 0.25 ? "Relevant match" : "Possible match";

  return (
    <main className="aagaz-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Discover Founders</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Find people worth reaching out to</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Discover founders whose companies and backgrounds align with your skills and ambitions. Calculated from your skills, industry interests, background, goals, location and available hiring information. Score is not a probability of receiving a reply.</p>

      {!profile ? (
        <div className="mt-6 rounded-2xl border bg-card p-6 shadow-sm"><p className="text-sm text-muted-foreground">Create a profile first so the scorer has skills and goals.</p><Link href="/profile" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Go to profile</Link></div>
      ) : (
        <>
          <form className="mt-6 grid gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5" method="get" aria-label="Search and filters">
            <input className="min-h-11 rounded-lg border bg-card px-3 text-sm lg:col-span-2" name="q" placeholder="Search founder, company, or keyword" defaultValue={query ?? ""} aria-label="Search founder or company" />
            <select className="min-h-11 rounded-lg border bg-card px-3 text-sm" name="industry" defaultValue={industry ?? ""} aria-label="Industry"><option value="">All industries</option>{INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}</select>
            <select className="min-h-11 rounded-lg border bg-card px-3 text-sm" name="location" defaultValue={location ?? ""} aria-label="Location"><option value="">All locations</option>{startupLocations.map(l => <option key={l} value={l}>{l}</option>)}</select>
            <select className="min-h-11 rounded-lg border bg-card px-3 text-sm" name="min" defaultValue={String(minScore)} aria-label="Minimum match score"><option value="0">Any score</option><option value="0.25">≥ 25 / 100</option><option value="0.5">≥ 50 / 100</option><option value="0.75">≥ 75 / 100</option></select>
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" name="hiring" value="1" defaultChecked={hiringOnly} className="h-4 w-4" /> Verified hiring only</label>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-5"><Button type="submit">Apply filters</Button><Link href="/discover" className="inline-flex min-h-10 items-center rounded-lg border px-3 text-sm">Clear</Link></div>
          </form>

          <p className="mt-4 text-sm text-muted-foreground" role="status">{results.length} founders · {ranked.length} startups for {profile.fullName ?? "your profile"}{(industry || location || query || minScore || hiringOnly) ? " · filters active" : ""}</p>

          {results.length === 0 ? (
            <div className="mt-4 rounded-2xl border bg-card p-6 text-sm leading-6 shadow-sm">
              {hiringOnly ? <><p className="font-medium">No verified hiring signals yet.</p><p className="text-muted-foreground">Zero verified hiring notes means no qualifying hiring notes were found and verified in this dataset — not that no company is hiring. Clear the hiring filter to see founders.</p></>
              : <><p className="font-medium">No founders match these filters.</p><p className="text-muted-foreground">Try lowering the minimum score or adding skills, industries, and locations on My Profile.</p></>}
            </div>
          ) : (
            <ol className="mt-4 flex flex-col gap-3" data-testid="discover-list">
              {results.map(({ founder, row, rank }) => (
                <li key={founder.id} className="rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
                  <div className="flex flex-wrap gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground" aria-hidden>{initials(founder.name)}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div><Link href={`/founders/${founder.id}`} data-testid="founder-link" className="text-base font-semibold hover:underline">{founder.name}</Link><p className="text-sm text-muted-foreground">{founder.role} · {row.startup.name} · {row.startup.industry}{row.startup.hqCity ? ` · ${row.startup.hqCity}` : ""}</p></div>
                        <div className="text-right"><span className="tabular inline-flex items-center rounded-full bg-primary px-2.5 py-1 text-sm font-semibold text-primary-foreground">{Math.round(row.score * 100)} / 100</span><p className="mt-1 text-xs text-muted-foreground">{scoreLabel(row.score)} · #{rank} startup · {row.score.toFixed(3)}</p></div>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{row.startup.description}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">{row.chips.slice(0, 3).map(c => <Badge key={c.factor} variant="outline" title={c.detail}>{c.label}: {c.detail}</Badge>)}</div>
                      <p className="mt-2 text-xs text-muted-foreground">Source: official company evidence on founder profile · {founder.email ? `Contact: ${founder.confidence ?? "unknown"} confidence` : "Contact: unknown email"}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Link href={`/founders/${founder.id}`} className="inline-flex min-h-10 items-center rounded-lg border px-3 text-sm font-medium">Open profile</Link>
                        <DraftEmailButton founderId={founder.id} existingOutreachId={getOutreachByFounderId(founder.id)?.id} founderName={founder.name} companyName={row.startup.name} matchScore={row.score} />
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </main>
  );
}
