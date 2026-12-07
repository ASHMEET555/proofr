"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { OutreachRecord } from "@/lib/outreach/repository";
import { persistOutreachRecord } from "@/lib/outreach/storage";
import { statusLabel, testSentLabel } from "@/lib/outreach/status";

type Props = {
  record: OutreachRecord;
  founderName: string;
  companyName: string;
  matchScore: number;
  chips: Array<{ label: string; detail: string }>;
  factLabels: string[];
  outreachMode: "simulation" | "smtp";
};

export function OutreachEditor({
  record,
  founderName,
  companyName,
  matchScore,
  chips,
  factLabels,
  outreachMode,
}: Props) {
  const [subject, setSubject] = useState(record.subject);
  const [body, setBody] = useState(record.body);
  const [notes, setNotes] = useState(record.notes ?? "");
  const [followUpOn, setFollowUpOn] = useState(record.followUpOn ?? "");
  const [status, setStatus] = useState(record.status);
  const [busy, setBusy] = useState(false);

  const dirty = useMemo(
    () =>
      subject !== record.subject ||
      body !== record.body ||
      notes !== (record.notes ?? "") ||
      followUpOn !== (record.followUpOn ?? ""),
    [subject, body, notes, followUpOn, record],
  );

  async function patch(patch: Record<string, unknown>, success: string) {
    setBusy(true);
    const merged = {
      ...record,
      subject,
      body,
      notes: notes || null,
      followUpOn: followUpOn || null,
      ...patch,
    };
    const res = await fetch(`/api/outreach/${record.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...patch, record: merged }),
    });
    const data = (await res.json()) as { record?: OutreachRecord; error?: string };
    setBusy(false);
    if (!res.ok || !data.record) {
      toast.error(data.error ?? "Update failed.");
      return null;
    }
    setStatus(data.record.status);
    persistOutreachRecord({ ...data.record, founderName, companyName });
    toast.success(success);
    return data.record;
  }

  async function save() {
    const payload: Record<string, unknown> = { subject, body };
    if (notes.trim()) payload.notes = notes;
    else payload.notes = null;
    if (followUpOn.trim()) payload.followUpOn = followUpOn;
    else payload.followUpOn = null;
    await patch(payload, "Draft saved.");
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
    await patch({ subject, body, notes: notes || null, followUpOn: followUpOn || null, status: "ready" }, "Marked ready for review.");
  }

  async function approve() {
    await patch(
      { subject, body, notes: notes || null, followUpOn: followUpOn || null, status: "approved" },
      "Approved for test send. No founder will be contacted.",
    );
  }

  async function sendTest() {
    setBusy(true);
    persistOutreachRecord({ ...record, subject, body, notes: notes || null, followUpOn: followUpOn || null, status });
    const res = await fetch(`/api/outreach/${record.id}/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        record: { ...record, subject, body, notes: notes || null, followUpOn: followUpOn || null, status: "approved" },
      }),
    });
    const data = (await res.json()) as {
      record?: OutreachRecord;
      message?: string;
      error?: string;
      simulated?: boolean;
    };
    setBusy(false);
    if (res.status === 403) {
      toast.error(data.error ?? "Send blocked.");
      return;
    }
    if (!res.ok || !data.record) {
      toast.error(data.error ?? "Send failed.");
      return;
    }
    setStatus(data.record.status);
    persistOutreachRecord({ ...data.record, founderName, companyName });
    toast.success(data.message ?? "Send completed.");
  }

  async function copyBody() {
    await navigator.clipboard.writeText(body);
    toast.success("Copied email body.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
        In this assignment, emails can only be simulated or sent to your explicitly configured test
        inbox. Founder addresses cannot be contacted. Current mode:{" "}
        <strong>{outreachMode === "smtp" ? "SMTP test" : "Simulation"}</strong>.
      </div>

      <div className="rounded-md border p-4 text-sm">
        <p className="font-medium">
          {founderName} at {companyName}
        </p>
        <p className="text-muted-foreground">Match score: {matchScore.toFixed(3)}</p>
        <p className="mt-2" data-testid="outreach-status">
          Status:{" "}
          <Badge variant="secondary">
            {status === "test_sent" ? testSentLabel(outreachMode) : statusLabel(status)}
          </Badge>
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <Badge key={chip.label} variant="outline">
              {chip.label}: {chip.detail}
            </Badge>
          ))}
        </div>
        <p className="mt-2">
          <Link href="/outreach" className="underline">
            Back to outreach tracker
          </Link>
        </p>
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
          className="text-[15px] leading-7"
        />
        <p className="text-xs text-muted-foreground tabular">{body.length} characters{dirty ? " · Unsaved changes" : " · Saved"} · Last saved status: {statusLabel(status)}</p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          data-testid="outreach-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="follow-up">Follow-up date (YYYY-MM-DD)</Label>
        <Input
          id="follow-up"
          data-testid="outreach-follow-up"
          value={followUpOn}
          onChange={(e) => setFollowUpOn(e.target.value)}
          placeholder="2026-12-15"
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
        <Button
          type="button"
          variant="secondary"
          data-testid="mark-ready"
          disabled={busy}
          onClick={() => void markReady()}
        >
          Mark ready
        </Button>
        <Button
          type="button"
          variant="secondary"
          data-testid="approve-draft"
          disabled={busy || (status !== "ready" && status !== "approved")}
          onClick={() => void approve()}
        >
          Approve
        </Button>
        <Button
          type="button"
          data-testid="send-simulate"
          disabled={busy || status !== "approved"}
          onClick={() => void sendTest()}
        >
          {outreachMode === "smtp" ? "Send test email" : "Simulate test send"}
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
        Template: <strong>{templateId}</strong> · Status: <strong>{statusLabel(status)}</strong>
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
    </div>
  );
}