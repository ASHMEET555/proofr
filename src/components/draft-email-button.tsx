"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { loadStoredOutreach, persistOutreachRecord } from "@/lib/outreach/storage";
import type { OutreachRecord } from "@/lib/outreach/repository";
import { PROFILE_STORAGE_KEY } from "@/lib/profile/snapshot";

type Props = {
  founderId: string;
  existingOutreachId?: string | null;
  founderName?: string;
  companyName?: string;
  matchScore?: number;
};

export function DraftEmailButton({ founderId, existingOutreachId, founderName, companyName, matchScore }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function openDraft() {
    setBusy(true);
    setError(null);
    try {
      const profileRaw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (profileRaw) {
        await fetch("/api/profile/hydrate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: profileRaw,
        });
      }
      if (existingOutreachId && loadStoredOutreach().some((row) => row.id === existingOutreachId)) {
        router.push(`/outreach/${existingOutreachId}`);
        return;
      }
      const res = await fetch("/api/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          founderId,
          variant: 0,
          profile: profileRaw ? JSON.parse(profileRaw) : undefined,
        }),
      });
      const data = (await res.json()) as { id?: string; record?: OutreachRecord; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Draft failed.");
      if (data.record) {
        persistOutreachRecord({
          ...data.record,
          founderName,
          companyName,
          matchScore,
        });
        await fetch("/api/outreach/hydrate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: profileRaw ? JSON.parse(profileRaw) : null,
            records: [data.record],
          }),
        });
      }
      router.push(`/outreach/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Draft failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" disabled={busy} data-testid="draft-email" onClick={() => void openDraft()}>
        {existingOutreachId ? "Open email draft" : "Draft personalized email"}
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}