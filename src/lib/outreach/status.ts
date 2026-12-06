export const OUTREACH_STATUSES = [
  "draft",
  "ready",
  "approved",
  "test_sent",
  "contacted_manual",
  "follow_up_planned",
  "replied_manual",
  "archived",
] as const;

export type OutreachStatus = (typeof OUTREACH_STATUSES)[number];

export const STATUS_LABELS: Record<OutreachStatus, string> = {
  draft: "Draft",
  ready: "Ready for review",
  approved: "Approved",
  test_sent: "Test sent",
  contacted_manual: "Contacted manually",
  follow_up_planned: "Follow-up planned",
  replied_manual: "Replied manually",
  archived: "Archived",
};

/** Client PATCH may not set test_sent. */
export const PATCHABLE_STATUSES = new Set<OutreachStatus>([
  "draft",
  "ready",
  "approved",
  "contacted_manual",
  "follow_up_planned",
  "replied_manual",
  "archived",
]);

const TRANSITIONS: Record<OutreachStatus, OutreachStatus[]> = {
  draft: ["ready", "archived"],
  ready: ["draft", "approved", "archived"],
  approved: ["draft", "contacted_manual", "follow_up_planned", "replied_manual", "archived"],
  test_sent: ["contacted_manual", "follow_up_planned", "replied_manual", "archived"],
  contacted_manual: ["follow_up_planned", "replied_manual", "archived"],
  follow_up_planned: ["replied_manual", "contacted_manual", "archived"],
  replied_manual: ["archived"],
  archived: [],
};

export function canTransition(from: OutreachStatus, to: OutreachStatus): boolean {
  if (from === to) return true;
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: string, to: string): void {
  if (!OUTREACH_STATUSES.includes(from as OutreachStatus)) {
    throw new Error(`Unknown current status: ${from}`);
  }
  if (!PATCHABLE_STATUSES.has(to as OutreachStatus)) {
    throw new Error(`Unsupported status: ${to}`);
  }
  if (!canTransition(from as OutreachStatus, to as OutreachStatus)) {
    throw new Error(`Invalid status transition from ${from} to ${to}.`);
  }
}

export function nextPatchableStatuses(from: string): OutreachStatus[] {
  const current = from as OutreachStatus;
  if (!OUTREACH_STATUSES.includes(current)) return [];
  return TRANSITIONS[current].filter((status) => PATCHABLE_STATUSES.has(status));
}

export function statusLabel(status: string): string {
  if (status === "test_sent") return "Test sent";
  return STATUS_LABELS[status as OutreachStatus] ?? status;
}

export function testSentLabel(mode: "simulation" | "smtp"): string {
  return mode === "smtp" ? "Test email sent" : "Simulated test sent";
}