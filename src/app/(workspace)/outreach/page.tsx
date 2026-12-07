import { connection } from "next/server";
import { OutreachTracker } from "@/components/outreach-tracker";
import { outreachMode } from "@/lib/config";
import { listOutreach } from "@/lib/outreach/repository";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function param(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function OutreachListPage({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const q = param(params.q) ?? "";
  const status = param(params.status) ?? "";
  const rows = listOutreach({});
  return (
    <main className="aagaz-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Outreach</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Your outreach</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Keep track of thoughtful introductions and follow-ups. Mode: {outreachMode()} — test_sent means test
        sent, not founder contacted. No open/reply tracking is faked. On Vercel, this list also reads drafts
        stored in this browser.
      </p>
      <div className="mt-5 rounded-2xl border bg-card p-5 shadow-sm">
        <OutreachTracker rows={JSON.parse(JSON.stringify(rows))} initialQ={q} initialStatus={status} />
      </div>
    </main>
  );
}