import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { outreachMode } from "@/lib/config";
import { getDatabaseStatus } from "@/lib/db/status";

export const dynamic = "force-dynamic";

export default async function Home() {
  await connection();
  const mode = outreachMode();
  const database = getDatabaseStatus();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-16">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium tracking-wide text-muted-foreground">Aagaz</p>
        <h1 className="text-4xl font-semibold tracking-tight">Startup outreach, kept local.</h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          Aagaz is a single-user desk for turning a background into a sourced list of Indian
          startup founders, a reason for each match, and a draft you review before anything is
          sent. Profile and discovery are live. Founder emails come next.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Workspace</CardTitle>
          <CardDescription>Nothing here contacts a founder.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Local SQLite</Badge>
            <Badge variant="outline">{mode === "smtp" ? "SMTP test mode" : "Simulation mode"}</Badge>
            <Badge variant={database.ok ? "secondary" : "destructive"}>
              {database.ok ? "Database connected" : "Database unavailable"}
            </Badge>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            {database.ok
              ? `SELECT 1 succeeded. Foreign keys are ${database.foreignKeys === 1 ? "on" : "off"}.`
              : database.message}
          </p>
          <p className="text-sm leading-6 text-muted-foreground">
            Load your profile on /profile, then rank startups on /discover.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
