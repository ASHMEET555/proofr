"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  founderId: string;
  existingOutreachId?: string | null;
};

export function DraftEmailButton({ founderId, existingOutreachId }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function openDraft() {
    setBusy(true);
    setError(null);
    try {
      if (existingOutreachId) {
        router.push(`/outreach/${existingOutreachId}`);
        return;
      }
      const res = await fetch("/api/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ founderId, variant: 0 }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Draft failed.");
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