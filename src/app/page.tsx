import Link from "next/link";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dashboardCounts, RELEVANT_SCORE_THRESHOLD, topFounderMatches } from "@/lib/dashboard";
import { outreachMode } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Home() {
  await connection();
  const counts = dashboardCounts();
  const matches = topFounderMatches();
  const mode = outreachMode();
  const profileReady = Boolean(matches.profile?.fullName && matches.profile.skills.length);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-10">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium tracking-wide text-muted-foreground">Overview</p>
        <h1 className="text-3xl font-semibold tracking-tight">Workspace</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Local directory of sourced Indian startups, a saved profile, ranked founders, and drafts
          that never email a founder by accident. Send mode: {mode}. Sample size is {counts.startups}{" "}
          companies — not a market census.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Startups" value={counts.startups} />
        <Stat label="Founders" value={counts.founders} />
        <Stat
          label={`Matches ≥ ${RELEVANT_SCORE_THRESHOLD}`}
          value={matches.profile ? matches.relevant : "—"}
        />
        <Stat label="Saved drafts" value={counts.drafts} />
        <Stat label="Approved" value={counts.approved} />
        <Stat label="Test sent" value={counts.testSent} />
        <Stat label="Follow-ups due" value={counts.followUpsDue} />
      </div>

      {!profileReady ? (
        <Card>
          <CardHeader>
            <CardTitle>Finish your profile</CardTitle>
            <CardDescription>
              Load the fictional Ananya Rao sample or upload a CV so matching has skills and goals.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/profile"
              className="inline-flex h-8 w-fit items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
            >
              Finish your profile
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Top matches</CardTitle>
          <CardDescription>Same scorer as Discover. Scores are 0–1, not reply odds.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {!matches.profile ? (
            <p className="text-sm text-muted-foreground">Save a profile to rank founders.</p>
          ) : matches.top.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No matching founders yet. Adjust skills or industries on Profile.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {matches.top.map((row) => (
                <li key={row.founderId} className="rounded-md border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/founders/${row.founderId}`} className="font-medium underline">
                      {row.founderName}
                    </Link>
                    <Badge>{row.score.toFixed(3)}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {row.startupName} · {row.industry}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {row.chips.slice(0, 3).map((chip) => (
                      <Badge key={chip.factor} variant="outline">
                        {chip.label}
                      </Badge>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {counts.drafts === 0 ? (
            <p className="text-sm text-muted-foreground">Drafts you save will appear here.</p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Link href="/discover" className="inline-flex h-8 items-center rounded-lg border px-3 text-sm">
              Discover founders
            </Link>
            <Link href="/outreach" className="inline-flex h-8 items-center rounded-lg border px-3 text-sm">
              Review drafts
            </Link>
            <Link href="/data-quality" className="inline-flex h-8 items-center rounded-lg border px-3 text-sm">
              Inspect dataset quality
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}