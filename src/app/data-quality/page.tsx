import { connection } from "next/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dataQualityPageModel } from "@/lib/data-quality";

export const dynamic = "force-dynamic";

export default async function DataQualityPage() {
  await connection();
  const model = dataQualityPageModel();
  const { report } = model;

  return (
    <main className="aagaz-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">Data quality</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Startup sample credibility</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Live values from the local database. Zero hiring notes means no qualifying hiring notes were found and verified — not that no company is hiring. Unknown email does not mean a founder has no email. MX does not prove deliverability. This is a curated sample, not a market census.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Startups" value={report.startups} />
        <Stat label="Founders" value={report.founders} />
        <Stat label="Evidence rows" value={report.evidenceRows} />
        <Stat label="Websites" value={report.websites} />
        <Stat label="Publicly confirmed emails" value={report.confidence.publicly_confirmed} />
        <Stat label="Domain valid (MX, not mailbox)" value={report.confidence.domain_valid} />
        <Stat label="Role emails" value={report.emailType.role} />
        <Stat label="Personal emails" value={report.emailType.personal} />
        <Stat label="Inferred emails" value={report.confidence.inferred} />
        <Stat label="Unknown emails" value={report.confidence.unknown} />
        <Stat label="Invalid emails" value={report.confidence.invalid} />
        <Stat label="Unverified emails" value={report.confidence.unverified} />
        <Stat label="Hiring notes" value={model.hiring} />
        <Stat label="Startup evidence coverage" value={`${report.startupEvidenceCoveragePercent}%`} />
        <Stat label="Founder evidence coverage" value={`${report.founderEvidenceCoveragePercent}%`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Email labels</CardTitle>
          <CardDescription>
            MX validation confirms that the domain has mail exchange records. It does not establish
            that an individual mailbox exists or that the address is deliverable. This product never
            uses the phrase verified deliverable.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How this sample was built</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
          <p>
            Facts come from each company&apos;s own website. Directories and news were not used as
            sources of names, roles, or emails.
          </p>
          <p>
            A company is included only when the official page names a person and a role and supports
            an India headquarters or founding office. That is why some well-known firms are missing.
          </p>
          <p>
            Most founder inboxes stay Unknown because personal addresses were not printed. Role
            inboxes are stored only when the page showed them.
          </p>
          <p>Evidence URLs stay attached so every row can be reopened.</p>
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b bg-muted/40">
            <tr>
              <th className="p-3">Company</th>
              <th className="p-3">Industry</th>
              <th className="p-3">Location</th>
              <th className="p-3">Website</th>
              <th className="p-3">Founders</th>
              <th className="p-3">Hiring</th>
              <th className="p-3">Source evidence</th>
              <th className="p-3">Last verified</th>
            </tr>
          </thead>
          <tbody>
            {model.companies.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="p-3">
                  <a className="underline" href={row.website} rel="noreferrer" target="_blank">
                    {row.name}
                  </a>
                </td>
                <td className="p-3">{row.industry}</td>
                <td className="p-3">{row.location}</td>
                <td className="p-3">
                  <a className="underline" href={row.website} rel="noreferrer" target="_blank">
                    Open site
                  </a>
                </td>
                <td className="p-3">{row.founderCount}</td>
                <td className="p-3">{row.hiring ? "Yes" : "Unknown"}</td>
                <td className="p-3">
                  <a className="underline" href={row.sourceUrl} rel="noreferrer" target="_blank">
                    Evidence
                  </a>
                </td>
                <td className="p-3">{row.lastVerified}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="tabular mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}