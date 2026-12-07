"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  nextPatchableStatuses,
  statusLabel,
  type OutreachStatus,
} from "@/lib/outreach/status";
import type { OutreachListItem } from "@/lib/outreach/repository";
import { loadStoredOutreach, persistOutreachRecord } from "@/lib/outreach/storage";

const FILTER_STATUSES: OutreachStatus[] = [
  "draft",
  "ready",
  "approved",
  "test_sent",
  "contacted_manual",
  "follow_up_planned",
  "replied_manual",
  "archived",
];

type Props = {
  rows: OutreachListItem[];
  initialQ?: string;
  initialStatus?: string;
};

function mergeRows(server: OutreachListItem[]): OutreachListItem[] {
  const map = new Map<string, OutreachListItem>();
  for (const row of server) map.set(row.id, row);
  for (const row of loadStoredOutreach()) {
    const prev = map.get(row.id);
    map.set(row.id, {
      ...prev,
      ...row,
      founderName: row.founderName ?? prev?.founderName ?? "Founder",
      companyName: row.companyName ?? prev?.companyName ?? "Company",
    });
  }
  return [...map.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function OutreachTracker({ rows, initialQ = "", initialStatus = "" }: Props) {
  const [merged, setMerged] = useState<OutreachListItem[]>(rows);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [q, setQ] = useState(initialQ);
  const [status, setStatus] = useState(initialStatus);

  useEffect(() => {
    setMerged(mergeRows(rows));
  }, [rows]);

  const visible = useMemo(() => {
    const query = q.trim().toLowerCase();
    return merged.filter((row) => {
      if (status && row.status !== status) return false;
      if (!query) return true;
      return `${row.founderName} ${row.companyName} ${row.subject}`.toLowerCase().includes(query);
    });
  }, [merged, q, status]);

  async function patchRow(id: string, patch: Record<string, unknown>) {
    const current = merged.find((row) => row.id === id);
    setBusyId(id);
    const res = await fetch(`/api/outreach/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...patch, record: current ? { ...current, ...patch } : undefined }),
    });
    const data = (await res.json()) as { record?: OutreachListItem; error?: string };
    setBusyId(null);
    if (!res.ok) {
      toast.error(data.error ?? "Update failed.");
      return;
    }
    if (data.record) persistOutreachRecord({ ...current, ...data.record });
    setMerged(mergeRows(rows));
    toast.success("Outreach updated.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {FILTER_STATUSES.map((value) => {
          const n = merged.filter((row) => row.status === value).length;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(status === value ? "" : value)}
              className={`rounded-full border px-3 py-1.5 text-xs ${status === value ? "bg-primary text-primary-foreground" : "bg-card"}`}
            >
              {statusLabel(value)} · <span className="tabular">{n}</span>
            </button>
          );
        })}
      </div>

      <form
        className="flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Input
          name="q"
          placeholder="Search founder or company"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          className="max-w-sm"
        />
        <select
          name="status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-9 rounded-md border px-3 text-sm"
        >
          <option value="">All statuses</option>
          {FILTER_STATUSES.map((value) => (
            <option key={value} value={value}>
              {statusLabel(value)}
            </option>
          ))}
        </select>
        <Button type="submit">Apply</Button>
      </form>

      {visible.length === 0 ? (
        <div className="rounded-xl bg-muted/50 p-6 text-center">
          <p className="font-medium">Your networking pipeline starts with your first draft.</p>
          <p className="mt-1 text-sm text-muted-foreground">Drafts you save will show up here.</p>
          <Link
            href="/discover"
            className="mt-3 inline-flex min-h-10 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
          >
            Discover founders
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b bg-muted/40">
              <tr>
                <th className="p-3">Founder</th>
                <th className="p-3">Company</th>
                <th className="p-3">Subject</th>
                <th className="p-3">Status</th>
                <th className="p-3">Created</th>
                <th className="p-3">Updated</th>
                <th className="p-3">Follow-up</th>
                <th className="p-3">Notes</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id} className="border-b last:border-0 align-top">
                  <td className="p-3">{row.founderName}</td>
                  <td className="p-3">{row.companyName}</td>
                  <td className="p-3 max-w-[180px] truncate">{row.subject}</td>
                  <td className="p-3">
                    <Badge variant="outline">{statusLabel(row.status)}</Badge>
                    {nextPatchableStatuses(row.status).length > 0 ? (
                      <select
                        className="mt-2 block w-full rounded-md border px-2 py-1 text-xs"
                        defaultValue=""
                        disabled={busyId === row.id}
                        onChange={(event) => {
                          const next = event.target.value;
                          if (next) void patchRow(row.id, { status: next });
                        }}
                      >
                        <option value="">Change status</option>
                        {nextPatchableStatuses(row.status).map((value) => (
                          <option key={value} value={value}>
                            {statusLabel(value)}
                          </option>
                        ))}
                      </select>
                    ) : null}
                  </td>
                  <td className="p-3">{row.createdAt.slice(0, 10)}</td>
                  <td className="p-3">{row.updatedAt.slice(0, 10)}</td>
                  <td className="p-3">
                    <Input
                      type="date"
                      data-testid="outreach-follow-up"
                      defaultValue={row.followUpOn ?? ""}
                      className="h-8 w-[9.5rem]"
                      disabled={busyId === row.id}
                      onBlur={(event) => {
                        const value = event.target.value || null;
                        if (value === row.followUpOn) return;
                        void patchRow(row.id, { followUpOn: value });
                      }}
                    />
                  </td>
                  <td className="p-3">
                    <Input
                      data-testid="outreach-notes"
                      defaultValue={row.notes ?? ""}
                      className="h-8 min-w-[8rem]"
                      disabled={busyId === row.id}
                      onBlur={(event) => {
                        const value = event.target.value.trim() || null;
                        if (value === row.notes) return;
                        void patchRow(row.id, { notes: value });
                      }}
                    />
                  </td>
                  <td className="p-3">
                    <Link href={`/outreach/${row.id}`} className="underline">
                      Open editor
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}