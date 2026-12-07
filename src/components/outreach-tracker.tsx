"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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

export function OutreachTracker({ rows, initialQ = "", initialStatus = "" }: Props) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function patchRow(id: string, patch: Record<string, unknown>) {
    setBusyId(id);
    const res = await fetch(`/api/outreach/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = (await res.json()) as { error?: string };
    setBusyId(null);
    if (!res.ok) {
      toast.error(data.error ?? "Update failed.");
      return;
    }
    toast.success("Outreach updated.");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <form className="flex flex-wrap gap-3" method="get">
        <Input
          name="q"
          placeholder="Search founder or company"
          defaultValue={initialQ}
          className="max-w-sm"
        />
        <select
          name="status"
          defaultValue={initialStatus}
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

      {rows.length === 0 ? (
        <div className="rounded-xl bg-muted/50 p-6 text-center"><p className="font-medium">Your networking pipeline starts with your first draft.</p><p className="mt-1 text-sm text-muted-foreground">Drafts you save will show up here.</p><Link href="/discover" className="mt-3 inline-flex min-h-10 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">Discover founders</Link></div>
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
              {rows.map((row) => (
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
                        {nextPatchableStatuses(row.status).map((status) => (
                          <option key={status} value={status}>
                            {statusLabel(status)}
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