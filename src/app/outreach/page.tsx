import { connection } from "next/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { OutreachTracker } from "@/components/outreach-tracker";
import { outreachMode } from "@/lib/config";
import { listOutreach } from "@/lib/outreach/repository";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function param(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function OutreachListPage({ searchParams }: Props) {
  await connection();
  const params = await searchParams;
  const q = param(params.q);
  const status = param(params.status);
  const rows = listOutreach({ q, status });
  const mode = outreachMode();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Outreach</CardTitle>
          <CardDescription>
            Pipeline for saved drafts. Default send mode is simulation ({mode}). Founder addresses
            cannot be contacted.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OutreachTracker rows={rows} initialQ={q} initialStatus={status} />
        </CardContent>
      </Card>
    </main>
  );
}