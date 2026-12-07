import Link from "next/link";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { INDUSTRIES } from "@/lib/ingest/constants";
import { listAllFounders } from "@/lib/founders/repository";
import { rankStartups } from "@/lib/matching/rank";
import { getUserProfile } from "@/lib/profile/repository";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function param(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function DiscoverPage({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const profile = getUserProfile();
  const industry = param(params.industry);
  const query = param(params.q);
  const hiringOnly = param(params.hiring) === "1";
  const minScore = Number(param(params.min) ?? "0") || 0;

  const ranked = profile
    ? rankStartups(profile, { industry, query, hiringOnly, minScore })
    : [];
  const foundersByStartup = new Map<string, ReturnType<typeof listAllFounders>>();
  for (const founder of listAllFounders()) {
    const list = foundersByStartup.get(founder.startupId) ?? [];
    list.push(founder);
    foundersByStartup.set(founder.startupId, list);
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Discover</CardTitle>
          <CardDescription>Weighted match against the local startup directory. No emails are sent here.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {!profile ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">Create a profile first so the scorer has skills and goals.</p>
              <Link
                href="/profile"
                className="inline-flex h-9 w-fit items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium"
              >
                Go to profile
              </Link>
            </div>
          ) : (
            <form className="grid gap-3 md:grid-cols-4" method="get">
              <input
                className="rounded-md border px-3 py-2 text-sm md:col-span-2"
                name="q"
                placeholder="Search name or description"
                defaultValue={query ?? ""}
              />
              <select
                className="rounded-md border px-3 py-2 text-sm"
                name="industry"
                defaultValue={industry ?? ""}
              >
                <option value="">All industries</option>
                {INDUSTRIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="hiring" value="1" defaultChecked={hiringOnly} />
                Hiring only
              </label>
              <Button type="submit" className="md:col-span-4 w-fit">
                Apply filters
              </Button>
            </form>
          )}

          {profile ? (
            <p className="text-sm text-muted-foreground">
              Showing {ranked.length} matches for {profile.fullName ?? "your profile"}.
            </p>
          ) : null}

          <ol className="flex flex-col gap-4" data-testid="discover-list">
            {ranked.map((row, index) => (
              <li key={row.startup.id} className="rounded-lg border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">
                      {index + 1}. {row.startup.name}
                    </p>
                    <p className="text-sm text-muted-foreground">{row.startup.industry}</p>
                  </div>
                  <Badge>{row.score.toFixed(3)}</Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{row.startup.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {row.chips.map((chip) => (
                    <Badge key={`${row.startup.id}-${chip.factor}`} variant="outline" title={chip.detail}>
                      {chip.label}: {chip.detail}
                    </Badge>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(foundersByStartup.get(row.startup.id) ?? []).map((founder) => (
                    <Link
                      key={founder.id}
                      href={`/founders/${founder.id}`}
                      className="text-sm underline underline-offset-2"
                      data-testid="founder-link"
                    >
                      {founder.name}
                    </Link>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </main>
  );
}