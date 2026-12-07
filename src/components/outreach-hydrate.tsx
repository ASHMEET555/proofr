"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OutreachEditor } from "@/components/outreach-editor";
import { loadStoredOutreach, type StoredOutreach } from "@/lib/outreach/storage";

export function OutreachHydrate({
  id,
  outreachMode,
}: {
  id: string;
  outreachMode: "simulation" | "smtp";
}) {
  const [stored, setStored] = useState<StoredOutreach | null | undefined>(undefined);

  useEffect(() => {
    setStored(loadStoredOutreach().find((row) => row.id === id) ?? null);
  }, [id]);

  if (stored === undefined) {
    return (
      <main className="aagaz-page mx-auto max-w-xl px-4 py-16 text-sm text-muted-foreground">
        <p>Opening draft…</p>
      </main>
    );
  }

  if (!stored) {
    return (
      <main className="aagaz-page mx-auto max-w-xl px-4 py-16 text-sm text-muted-foreground">
        <p>No draft in this browser for that id. Open Discover and click Draft personalized email again.</p>
        <p className="mt-3">
          <Link href="/discover" className="underline">
            Back to Discover
          </Link>
        </p>
      </main>
    );
  }

  return (
    <main className="aagaz-page mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <p className="text-sm text-muted-foreground">
        <Link href="/outreach" className="hover:underline">
          Outreach
        </Link>{" "}
        / Email draft
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Review your email</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        To: {stored.founderName ?? "Founder"} (draft only — founder addresses cannot be contacted)
      </p>
      <div className="mt-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
        <OutreachEditor
          record={stored}
          founderName={stored.founderName ?? "Founder"}
          companyName={stored.companyName ?? "Company"}
          matchScore={stored.matchScore ?? 0}
          chips={[]}
          factLabels={[]}
          outreachMode={outreachMode}
        />
      </div>
    </main>
  );
}