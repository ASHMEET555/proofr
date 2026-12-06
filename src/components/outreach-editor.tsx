"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { OutreachRecord } from "@/lib/outreach/repository";

type Props = {
  record: OutreachRecord;
  founderName: string;
  companyName: string;
  matchScore: number;
  chips: Array<{ label: string; detail: string }>;
  factLabels: string[];
};

export function OutreachEditor({
  record,
  founderName,
  companyName,
  matchScore,
  chips,
  factLabels,
}: Props) {
  const [subject, setSubject] = useState(record.subject);
  const [body, setBody] = useState(record.body);
  const [status, setStatus] = useState(record.status);
  const [busy, setBusy] = useState(false);

  const dirty = useMemo(
    () => subject !== record.subject || body !== record.body,
    [subject, body, record.subject, record.body],
  );

  async function save() {
    setBusy(true);
    const res = await fetch(`/api/outreach/${record.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, body }),
    });
    const data = (await res.json()) as { record?: OutreachRecord; error?: string };
    setBusy(false);
    if (!res.ok) {
      toast.error(data.error ?? "Save failed.");
      return;
    }
    toast.success("Draft saved.");
  }

  async function regenerate() {
    if (dirty) {
      const ok = window.confirm("You have unsaved edits. Regenerate and replace this draft?");
      if (!ok) return;
    }
    setBusy(true);
    const res = await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ founderId: record.founderId, variant: record.variant + 1 }),
    });
    const data = (await res.json()) as {
      record?: OutreachRecord;
      unchanged?: boolean;
      error?: string;
    };
    setBusy(false);
    if (!res.ok || !data.record) {
      toast.error(data.error ?? "Regenerate failed.");
      return;
    }
    setSubject(data.record.subject);
    setBody(data.record.body);
    setStatus(data.record.status);
    if (data.unchanged) {
      toast.message("Regenerated with the same overlap factor. Content unchanged.");
    } else {
      toast.success("Draft regenerated.");
    }
  }

  async function markReady() {
    setBusy(true);
    const res = await fetch(`/api/outreach/${record.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, body, status: "ready" }),
    });
    const data = (await res.json()) as { record?: OutreachRecord; error?: string };
    setBusy(false);
    if (!res.ok || !data.record) {
      toast.error(data.error ?? "Could not mark ready.");
      return;
    }
    setStatus(data.record.status);
    toast.success("Marked ready for review. No email was sent.");
  }

  async function copyBody() {
    await navigator.clipboard.writeText(body);
    toast.success("Copied email body.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-md border p-4 text-sm">
        <p className="font-medium">
          {founderName} at {companyName}
        </p>
        <p className="text-muted-foreground">Match score: {matchScore.toFixed(3)}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <Badge key={chip.label} variant="outline">
              {chip.label}: {chip.detail}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="subject">Subject</Label>
        <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="email-body">Body</Label>
        <Textarea
          id="email-body"
          data-testid="email-body"
          rows={16}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>

      <FactsPanel facts={factLabels} dirty={dirty} status={status} templateId={record.templateId} />

      <div className="flex flex-wrap gap-2">
        <Button type="button" data-testid="email-save" disabled={busy} onClick={() => void save()}>
          Save
        </Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => void regenerate()}>
          Regenerate
        </Button>
        <Button type="button" variant="secondary" disabled={busy} onClick={() => void markReady()}>
          Mark ready
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => void copyBody()}>
          Copy body
        </Button>
      </div>
    </div>
  );
}

function FactsPanel({
  facts,
  dirty,
  status,
  templateId,
}: {
  facts: string[];
  dirty: boolean;
  status: string;
  templateId: string;
}) {
  return (
    <div className="rounded-md border p-4 text-sm leading-6">
      <p>
        Template: <strong>{templateId}</strong> · Status: <strong>{status}</strong>
      </p>
      <p className="text-muted-foreground">
        Facts from generation: {facts.length ? facts.join("; ") : "None recorded"}
      </p>
      {dirty ? (
        <p className="text-amber-700 dark:text-amber-400">
          You edited this draft. Manual text is your responsibility and is not re-checked by grounding.
        </p>
      ) : (
        <p className="text-muted-foreground">Showing the last saved generated draft.</p>
      )}
      <p className="text-muted-foreground">This is a local draft only. Nothing is sent in Phase 5.</p>
    </div>
  );
}