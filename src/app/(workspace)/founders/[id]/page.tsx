import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { DraftEmailButton } from "@/components/draft-email-button";
import { getFounderBundle } from "@/lib/founders/repository";
import { startupRowFromRecord } from "@/lib/matching/startup-row";
import { scoreStartupDetailed } from "@/lib/matching/score";
import { getUserProfile } from "@/lib/profile/repository";
import { getOutreachByFounderId } from "@/lib/outreach/repository";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
function show(v: string | null | undefined) { return v?.trim() ? v : "Unknown"; }
function initials(n: string) { return n.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase(); }

export default async function FounderPage({ params }: Props) {
  await connection();
  const { id } = await params;
  const bundle = getFounderBundle(id);
  if (!bundle) notFound();
  const profile = getUserProfile();
  const match = profile ? scoreStartupDetailed(profile, startupRowFromRecord(bundle.startup)) : null;
  const outreach = getOutreachByFounderId(bundle.founder.id);
  const emailKnown = Boolean(bundle.founder.email);

  return (
    <main className="aagaz-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <p className="text-sm text-muted-foreground"><Link href="/discover" className="hover:underline">Discover</Link> / {bundle.founder.name}</p>
      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <section className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex gap-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent text-base font-semibold text-accent-foreground" aria-hidden>{initials(bundle.founder.name)}</span>
            <div><h1 className="text-2xl font-semibold tracking-tight">{bundle.founder.name}</h1><p className="text-sm text-muted-foreground">{show(bundle.founder.role)} at {bundle.startup.name}</p></div></div>
            <dl className="mt-5 grid gap-3 text-sm">
              <div><dt className="text-muted-foreground">Bio</dt><dd className="mt-0.5 leading-6">{show(bundle.founder.bio)}</dd></div>
              <div><dt className="text-muted-foreground">Public profile</dt><dd>{bundle.founder.profileUrl ? <a className="text-primary underline underline-offset-2" href={bundle.founder.profileUrl} rel="noreferrer" target="_blank">Open profile ↗</a> : "Unknown"}</dd></div>
            </dl>
          </section>

          <section className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="font-semibold">{bundle.startup.name}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{bundle.startup.description}</p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Industry</dt><dd>{bundle.startup.industry}</dd></div>
              <div><dt className="text-muted-foreground">Headquarters</dt><dd>{show([bundle.startup.hqCity, bundle.startup.hqRegion].filter(Boolean).join(", ") || null)}</dd></div>
              <div><dt className="text-muted-foreground">Stage</dt><dd>{show(bundle.startup.stage)}</dd></div>
              <div><dt className="text-muted-foreground">Website</dt><dd><a className="text-primary underline underline-offset-2" href={bundle.startup.website} rel="noreferrer" target="_blank">Open website ↗</a></dd></div>
              <div><dt className="text-muted-foreground">Careers</dt><dd>{bundle.startup.careersUrl ? <a className="text-primary underline underline-offset-2" href={bundle.startup.careersUrl} rel="noreferrer" target="_blank">Open careers ↗</a> : "Unknown"}</dd></div>
              <div><dt className="text-muted-foreground">Verified hiring note</dt><dd>{show(bundle.startup.hiringNote)}</dd></div>
            </dl>
            {bundle.startup.tags.length ? <div className="mt-3 flex flex-wrap gap-1.5">{bundle.startup.tags.map(t => <Badge key={t} variant="outline">{t}</Badge>)}</div> : null}
          </section>

          <section className="rounded-2xl border bg-card p-6 shadow-sm">
            <h2 className="font-semibold">Evidence</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm">{[...bundle.founderEvidence, ...bundle.startupEvidence].map(row => (
              <li key={row.id} className="rounded-xl bg-muted/50 p-3"><p className="font-medium">{row.field}</p><p className="mt-0.5 leading-6 text-muted-foreground">{row.fact}</p><p className="mt-1 text-xs text-muted-foreground">Collected {row.collectedOn} · Confidence: {row.confidence} · <a className="text-primary underline underline-offset-2" href={row.url} rel="noreferrer" target="_blank">Source ↗</a></p></li>))}
            </ul>
          </section>
        </div>

        <aside className="flex h-fit flex-col gap-4 lg:sticky lg:top-20">
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">Your match</h2>
            {!profile ? <p className="mt-2 text-sm text-muted-foreground">Load the fictional <Link className="underline" href="/profile">Ananya Rao sample</Link> on Profile first.</p>
            : match ? <><p className="tabular mt-3 text-3xl font-semibold">{Math.round(match.score * 100)}<span className="text-base text-muted-foreground"> / 100</span></p><p className="text-xs text-muted-foreground">{match.score.toFixed(3)} on 0–1 scale · not reply probability</p><div className="mt-3 flex flex-wrap gap-1.5">{match.chips.map(c => <Badge key={c.factor} variant="outline" title={c.detail}>{c.label}: {c.detail}</Badge>)}</div></> : null}
          </section>
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">Contact</h2>
            {emailKnown ? <dl className="mt-2 space-y-2 text-sm"><div><dt className="text-muted-foreground">Public email</dt><dd>{bundle.founder.email}</dd></div><div><dt className="text-muted-foreground">Type</dt><dd>{show(bundle.founder.emailType)}</dd></div><div><dt className="text-muted-foreground">Confidence</dt><dd>{show(bundle.founder.verificationStatus ?? bundle.founder.confidence)}</dd></div>{bundle.founder.contactSourceUrl && <div><a className="text-primary underline underline-offset-2" href={bundle.founder.contactSourceUrl} rel="noreferrer" target="_blank">Contact source ↗</a></div>}</dl>
            : <p className="mt-2 text-sm leading-6 text-muted-foreground">Unknown email — no public address found. Unknown does not mean the founder has no email. Drafts still work; founder addresses cannot be contacted.</p>}
            {profile && (
              <div className="mt-4">
                <DraftEmailButton
                  founderId={bundle.founder.id}
                  existingOutreachId={outreach?.id}
                  founderName={bundle.founder.name}
                  companyName={bundle.startup.name}
                  matchScore={match?.score}
                />
              </div>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
