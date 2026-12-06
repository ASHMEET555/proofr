import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DraftEmailButton } from "@/components/draft-email-button";
import { getFounderBundle } from "@/lib/founders/repository";
import { startupRowFromRecord } from "@/lib/matching/startup-row";
import { scoreStartupDetailed } from "@/lib/matching/score";
import { getUserProfile } from "@/lib/profile/repository";
import { getOutreachByFounderId } from "@/lib/outreach/repository";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

function show(value: string | null | undefined): string {
  return value?.trim() ? value : "Unknown";
}

export default async function FounderPage({ params }: Props) {
  await connection();
  const { id } = await params;
  const bundle = getFounderBundle(id);
  if (!bundle) notFound();

  const profile = getUserProfile();
  const match = profile
    ? scoreStartupDetailed(profile, startupRowFromRecord(bundle.startup))
    : null;
  const outreach = getOutreachByFounderId(bundle.founder.id);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-10">
      <p className="text-sm text-muted-foreground">
        <Link href="/discover">Discover</Link> / {bundle.founder.name}
      </p>
      <Card>
        <CardHeader>
          <CardTitle>{bundle.founder.name}</CardTitle>
          <CardDescription>
            {show(bundle.founder.role)} at {bundle.startup.name}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-8">
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-medium">Founder</h2>
            <dl className="grid gap-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Bio</dt>
                <dd>{show(bundle.founder.bio)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Profile URL</dt>
                <dd>
                  {bundle.founder.profileUrl ? (
                    <a className="underline" href={bundle.founder.profileUrl} rel="noreferrer" target="_blank">
                      {bundle.founder.profileUrl}
                    </a>
                  ) : (
                    "Unknown"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd>{show(bundle.founder.email)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email confidence</dt>
                <dd>{show(bundle.founder.verificationStatus ?? bundle.founder.confidence)}</dd>
              </div>
            </dl>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-medium">Startup</h2>
            <dl className="grid gap-2 text-sm">
              <div>
                <dt className="text-muted-foreground">Website</dt>
                <dd>
                  <a className="underline" href={bundle.startup.website} rel="noreferrer" target="_blank">
                    {bundle.startup.website}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Industry</dt>
                <dd>{bundle.startup.industry}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Description</dt>
                <dd>{bundle.startup.description}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Headquarters</dt>
                <dd>
                  {show(
                    [bundle.startup.hqCity, bundle.startup.hqRegion].filter(Boolean).join(", ") || null,
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Stage</dt>
                <dd>{show(bundle.startup.stage)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Tags</dt>
                <dd className="flex flex-wrap gap-2">
                  {bundle.startup.tags.length
                    ? bundle.startup.tags.map((tag) => (
                        <Badge key={tag} variant="outline">
                          {tag}
                        </Badge>
                      ))
                    : "Unknown"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Careers</dt>
                <dd>
                  {bundle.startup.careersUrl ? (
                    <a className="underline" href={bundle.startup.careersUrl} rel="noreferrer" target="_blank">
                      {bundle.startup.careersUrl}
                    </a>
                  ) : (
                    "Unknown"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Hiring</dt>
                <dd>{show(bundle.startup.hiringNote)}</dd>
              </div>
            </dl>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-medium">Evidence</h2>
            <ul className="flex flex-col gap-3 text-sm">
              {[...bundle.founderEvidence, ...bundle.startupEvidence].map((row) => (
                <li key={row.id} className="rounded-md border p-3">
                  <p className="font-medium">{row.field}</p>
                  <p className="text-muted-foreground">{row.fact}</p>
                  <a className="underline" href={row.url} rel="noreferrer" target="_blank">
                    {row.url}
                  </a>
                  <p className="text-xs text-muted-foreground">Confidence: {row.confidence}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-medium">Your match</h2>
            {!profile ? (
              <p className="text-sm text-muted-foreground">
                Load the fictional{" "}
                <Link className="underline" href="/profile">
                  Ananya Rao sample
                </Link>{" "}
                on Profile first.
              </p>
            ) : match ? (
              <>
                <Badge>Score {match.score.toFixed(3)}</Badge>
                <div className="flex flex-wrap gap-2">
                  {match.chips.map((chip) => (
                    <Badge key={chip.factor} variant="outline" title={chip.detail}>
                      {chip.label}: {chip.detail}
                    </Badge>
                  ))}
                </div>
              </>
            ) : null}
          </section>

          {profile ? (
            <DraftEmailButton founderId={bundle.founder.id} existingOutreachId={outreach?.id} />
          ) : null}
        </CardContent>
      </Card>
    </main>
  );
}