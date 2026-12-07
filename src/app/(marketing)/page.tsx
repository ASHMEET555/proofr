import Link from "next/link";
import { connection } from "next/server";
import { dashboardCounts } from "@/lib/dashboard";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  await connection();
  let startups = 30;
  let founders = 61;
  try {
    const counts = dashboardCounts();
    startups = counts.startups;
    founders = counts.founders;
  } catch {
    // Demo figures if DB is unavailable during static analysis.
  }

  return (
    <main>
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Aagaz — आगाज़</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Find Indian startup founders with evidence, not guesswork.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
          Aagaz helps students and early-career engineers discover named leaders at Indian technology
          companies, understand why they match, and draft short factual outreach—without bulk cold email or
          contacting founder inboxes by accident.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            Go to workspace
          </Link>
          <Link
            href="/profile"
            className="inline-flex min-h-11 items-center rounded-lg border bg-card px-5 text-sm font-medium"
          >
            Start with your profile
          </Link>
        </div>
        <dl className="mt-12 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <dt className="text-xs tracking-wide text-muted-foreground uppercase">Sourced startups</dt>
            <dd className="tabular mt-2 text-3xl font-semibold">{startups}</dd>
            <p className="mt-2 text-sm text-muted-foreground">Official websites only. Not a market census.</p>
          </div>
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <dt className="text-xs tracking-wide text-muted-foreground uppercase">Named founders</dt>
            <dd className="tabular mt-2 text-3xl font-semibold">{founders}</dd>
            <p className="mt-2 text-sm text-muted-foreground">Roles verified on company pages with evidence URLs.</p>
          </div>
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <dt className="text-xs tracking-wide text-muted-foreground uppercase">Safe send mode</dt>
            <dd className="mt-2 text-lg font-semibold">Simulation default</dd>
            <p className="mt-2 text-sm text-muted-foreground">Founder addresses are blocked; test inbox allowlist only.</p>
          </div>
        </dl>
      </section>

      <section className="border-t bg-muted/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {[
              ["Profile", "Upload a CV or load the fictional Ananya Rao demo. Edit skills, goals, and facts."],
              ["Discover", "Rank founders with a weighted, explainable scorer—same formula everywhere."],
              ["Draft", "Overlap or conservative templates with fact grounding. No invented achievements."],
              ["Outreach", "Review, simulate send, track notes and follow-ups. Founders are never emailed."],
            ].map(([title, body], i) => (
              <li key={title} className="rounded-2xl border bg-card p-5 shadow-sm">
                <p className="text-xs font-semibold text-primary">Step {i + 1}</p>
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">Built for the Proofr assignment</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
          Full methodology, cost analysis, and walkthrough live in{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">docs/</code>. Dataset quality is visible on
          the Data Quality page. This is a local-first demo; on Vercel the SQLite file uses ephemeral storage
          and re-seeds the directory from CSV on cold start—profile and drafts may reset between sessions.
        </p>
        <DocLinks />
      </section>
    </main>
  );
}

function DocLinks() {
  return (
    <ul className="mt-6 flex flex-wrap gap-4 text-sm">
      <li>
        <Link href="/data-quality" className="underline underline-offset-2">
          Inspect dataset quality
        </Link>
      </li>
      <li>
        <Link href="/discover" className="underline underline-offset-2">
          Browse founders
        </Link>
      </li>
      <li>
        <a
          href="https://github.com/ASHMEET555/proofr"
          className="underline underline-offset-2"
          rel="noreferrer"
          target="_blank"
        >
          GitHub repository
        </a>
      </li>
    </ul>
  );
}