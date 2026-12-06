import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  if (!record) notFound();
  const mode = outreachMode();

  const bundle = getFounderBundle(record.founderId);
  if (!bundle) notFound();
  const profile = getUserProfile();
  const match = profile
    ? scoreStartupDetailed(profile, startupRowFromRecord(bundle.startup))
    : { score: 0, chips: [] };

  const factLabels =
    profile?.facts
      .filter((fact) => record.factIds.includes(fact.id))
      .map((fact) => `${fact.kind}: ${fact.text}`) ?? [];

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-10">
      <p className="text-sm text-muted-foreground">
        <Link href={`/founders/${bundle.founder.id}`}>{bundle.founder.name}</Link> / Email draft
      </p>
      <Card>
        <CardHeader>
          <CardTitle>Email draft</CardTitle>
          <CardDescription>
            Fictional sample profiles use Ananya Rao only. No message is sent to any founder.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OutreachEditor
            record={JSON.parse(JSON.stringify(record))}
            founderName={bundle.founder.name}
            companyName={bundle.startup.name}
            matchScore={match.score}
            chips={match.chips.map((chip) => ({ label: chip.label, detail: chip.detail }))}
            factLabels={factLabels}
            outreachMode={mode}
          />
        </CardContent>
      </Card>
    </main>
  );
}