import { connection } from "next/server";
import { OutreachTracker } from "@/components/outreach-tracker";
import { outreachMode } from "@/lib/config";
import { listOutreach } from "@/lib/outreach/repository";
import { statusLabel, type OutreachStatus } from "@/lib/outreach/status";
export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
function param(v: string | string[] | undefined) { return Array.isArray(v) ? v[0] : v; }
const STATUSES: OutreachStatus[] = ["draft","ready","approved","test_sent","contacted_manual","follow_up_planned","replied_manual","archived"];
export default async function OutreachListPage({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const q = param(params.q); const status = param(params.status);
  const rows = listOutreach({ q, status });
  const all = listOutreach({});
  const today = new Date().toISOString().slice(0, 10);
  const due = all.filter(r => r.followUpOn && r.followUpOn <= today && ["follow_up_planned","contacted_manual"].includes(r.status));
  return (
    <main className="aagaz-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Outreach</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Your outreach</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Keep track of thoughtful introductions and follow-ups. Mode: {outreachMode()} — test_sent means test sent, not founder contacted. No open/reply tracking is faked.</p>
      <div className="mt-5 flex flex-wrap gap-2">{STATUSES.map(s => { const n = all.filter(r => r.status === s).length; return <a key={s} href={status === s ? "/outreach" : `/outreach?status=${s}`} className={`rounded-full border px-3 py-1.5 text-xs ${status === s ? "bg-primary text-primary-foreground" : "bg-card"}`}>{statusLabel(s)} · <span className="tabular">{n}</span></a>; })}</div>
      {due.length > 0 && <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">{due.length} follow-up(s) due or overdue.</p>}
      <div className="mt-5 rounded-2xl border bg-card p-5 shadow-sm"><OutreachTracker rows={rows} initialQ={q} initialStatus={status} /></div>
    </main>
  );
}
