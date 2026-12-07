import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { OutreachHydrate } from "@/components/outreach-hydrate";
import { OutreachEditor } from "@/components/outreach-editor";
import { getFounderBundle } from "@/lib/founders/repository";
import { startupRowFromRecord } from "@/lib/matching/startup-row";
import { scoreStartupDetailed } from "@/lib/matching/score";
import { getUserProfile } from "@/lib/profile/repository";
import { outreachMode } from "@/lib/config";
import { getOutreachById } from "@/lib/outreach/repository";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
export default async function OutreachPage({ params }: Props) {
  await connection();
  const { id } = await params;
  const record = getOutreachById(id);
  if (!record) return <OutreachHydrate id={id} outreachMode={outreachMode()} />;
  const bundle = getFounderBundle(record.founderId);
  if (!bundle) notFound();
  const profile = getUserProfile();
  const match = profile ? scoreStartupDetailed(profile, startupRowFromRecord(bundle.startup)) : { score: 0, chips: [] };
  const usedIds = new Set(record.factIds);
  const factLabels = profile?.facts.filter(f => usedIds.has(f.id)).map(f => `${f.kind}: ${f.text}`) ?? [];
  const stale = record.factIds.filter(fid => !profile?.facts.some(f => f.id === fid));

  return (
    <main className="aagaz-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <p className="text-sm text-muted-foreground"><Link href="/outreach" className="hover:underline">Outreach</Link> / <Link href={`/founders/${bundle.founder.id}`} className="hover:underline">{bundle.founder.name}</Link> / Email draft</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Review your email</h1>
      <p className="mt-1 text-sm text-muted-foreground">To: {bundle.founder.name} (draft only — founder addresses cannot be contacted) · Contact confidence: {bundle.founder.verificationStatus ?? bundle.founder.confidence ?? "unknown"}</p>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">{bundle.founder.name}</h2><p className="text-sm text-muted-foreground">{bundle.founder.role} · {bundle.startup.name}</p>
            <p className="tabular mt-3 text-2xl font-semibold">{Math.round(match.score * 100)} <span className="text-sm text-muted-foreground">/ 100 match</span></p>
            <div className="mt-2 flex flex-wrap gap-1.5">{match.chips.map(c => <Badge key={c.label} variant="outline">{c.label}: {c.detail}</Badge>)}</div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{bundle.startup.description}</p>
          </section>
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Facts used in this email</h2>
            {factLabels.length ? <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-6">{factLabels.map(f => <li key={f}>{f}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">None recorded.</p>}
            {stale.length > 0 && <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">Profile facts changed since generation ({stale.length} recorded fact ID(s) no longer present). This draft was not rewritten.</p>}
            <p className="mt-2 text-xs text-muted-foreground">User profile facts above · Company/founder facts come from evidence on the founder profile · Fixed template language is not a fact. Manual edits are not re-checked by grounding.</p>
          </section>
        </aside>
        <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
          <OutreachEditor record={JSON.parse(JSON.stringify(record))} founderName={bundle.founder.name} companyName={bundle.startup.name} matchScore={match.score} chips={match.chips.map(c => ({ label: c.label, detail: c.detail }))} factLabels={factLabels} outreachMode={outreachMode()} />
        </section>
      </div>
    </main>
  );
}
