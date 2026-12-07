import Link from "next/link";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { dashboardCounts, profileCompletion, RELEVANT_SCORE_THRESHOLD, topFounderMatches } from "@/lib/dashboard";
import { outreachMode } from "@/lib/config";
export const dynamic = "force-dynamic";

function initials(name: string) { return name.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function Home() {
  await connection();
  const counts = dashboardCounts();
  const matches = topFounderMatches();
  const mode = outreachMode();
  const completion = profileCompletion(matches.profile);
  const firstName = matches.profile?.fullName?.split(" ")[0];
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <main className="aagaz-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Overview</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{firstName ? `${greet}, ${firstName}` : "Welcome to Aagaz"}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Your next opportunity could start with one thoughtful connection. Send mode: {mode}. Sample of {counts.startups} companies — not a market census.</p>
        </div>
        <Link href="/discover" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Discover Founders</Link>
      </div>

      {!matches.profile ? (
        <section className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Start with your background</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">Upload a CV or load the fictional sample profile. Aagaz extracts facts, ranks founders with evidence, then drafts grounded emails for review.</p>
          <div className="mt-4 flex flex-wrap gap-2"><Link href="/profile" className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Upload CV / Load sample</Link></div>
          <ol className="mt-5 grid gap-3 text-sm sm:grid-cols-3"><li className="rounded-xl bg-muted p-3"><strong>1.</strong> Add background</li><li className="rounded-xl bg-muted p-3"><strong>2.</strong> Review extracted facts</li><li className="rounded-xl bg-muted p-3"><strong>3.</strong> Discover &amp; draft</li></ol>
        </section>
      ) : (
        <section className="mt-8 rounded-2xl border bg-card p-5 shadow-sm" aria-label="Profile completion">
          <div className="flex flex-wrap justify-between gap-2"><h2 className="font-semibold">Profile completion</h2><span className="tabular text-sm font-medium">{completion.percent}%</span></div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={completion.percent} aria-valuemin={0} aria-valuemax={100}><div className="h-full bg-primary transition-all" style={{ width: `${completion.percent}%` }} /></div>
          {completion.missing.length ? <p className="mt-3 text-sm text-muted-foreground">Next: {completion.missing.map(m => <Link key={m} href="/profile" className="mr-2 underline underline-offset-2">{m}</Link>)}</p> : <p className="mt-3 text-sm text-muted-foreground">Profile ready for matching.</p>}
        </section>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Startups" value={counts.startups} /><Stat label="Founders" value={counts.founders} />
        <Stat label={`Relevant ≥ ${RELEVANT_SCORE_THRESHOLD}`} value={matches.profile ? matches.relevant : "—"} /><Stat label="Draft emails" value={counts.drafts} />
        <Stat label="Approved" value={counts.approved} /><Stat label="Test sent" value={counts.testSent} />
        <Stat label="Follow-ups due" value={counts.followUpsDue} /><Stat label="Profile" value={`${completion.percent}%`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Top founder matches</h2><Link href="/discover" className="text-sm text-primary underline-offset-2 hover:underline">View all</Link></div>
          <p className="mt-1 text-xs text-muted-foreground">Same scorer as Discover. Score 0–1, not reply probability.</p>
          {!matches.profile ? <p className="mt-4 text-sm text-muted-foreground">Save a profile to rank founders.</p>
          : matches.top.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No matches yet. Add skills, industries, or goals on My Profile.</p>
          : <ul className="mt-4 divide-y">{matches.top.map((row, i) => (
            <li key={row.founderId} className="flex gap-3 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">{initials(row.founderName)}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap justify-between gap-2"><Link href={`/founders/${row.founderId}`} className="font-medium hover:underline">{i + 1}. {row.founderName}</Link><Badge className="tabular">{Math.round(row.score * 100)} / 100 · {row.score.toFixed(3)}</Badge></div>
                <p className="text-sm text-muted-foreground">{row.role} · {row.startupName} · {row.industry}{row.location ? ` · ${row.location}` : ""}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{row.chips.slice(0, 3).map(c => <Badge key={c.factor} variant="outline">{c.label}</Badge>)}</div>
              </div>
            </li>))}</ul>}
        </section>

        <aside className="flex flex-col gap-6">
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">Outreach</h2>
            <dl className="mt-3 space-y-2 text-sm"><div className="flex justify-between"><dt className="text-muted-foreground">Drafts</dt><dd className="tabular font-medium">{counts.drafts}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">Approved</dt><dd className="tabular font-medium">{counts.approved}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">Simulated test sent</dt><dd className="tabular font-medium">{counts.testSent}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">Follow-ups due</dt><dd className="tabular font-medium">{counts.followUpsDue}</dd></div></dl>
            <Link href="/outreach" className="mt-4 inline-flex min-h-10 items-center rounded-lg border px-3 text-sm">{counts.drafts ? "Continue editing drafts" : "Open outreach"}</Link>
            {counts.drafts === 0 && <p className="mt-3 text-sm text-muted-foreground">Your networking pipeline starts with your first draft.</p>}
          </section>
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">Next actions</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link className="underline underline-offset-2" href="/profile">Complete profile</Link></li>
              <li><Link className="underline underline-offset-2" href="/discover">Explore high-fit founders</Link></li>
              <li><Link className="underline underline-offset-2" href="/outreach">Review drafts &amp; follow-ups</Link></li>
              <li><Link className="underline underline-offset-2" href="/data-quality">Inspect data quality</Link></li>
            </ul>
          </section>
        </aside>
      </div>
    </main>
  );
}
function Stat({ label, value }: { label: string; value: number | string }) {
  return <div className="rounded-2xl border bg-card p-4 shadow-sm"><p className="text-xs tracking-wide text-muted-foreground uppercase">{label}</p><p className="tabular mt-1 text-2xl font-semibold">{value}</p></div>;
}
