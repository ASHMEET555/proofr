"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadStoredOutreach, persistOutreachRecord } from "@/lib/outreach/storage";
import { PROFILE_STORAGE_KEY } from "@/lib/profile/snapshot";

export function OutreachHydrate({ id }: { id: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("Loading draft on this server…");

  useEffect(() => {
    const record = loadStoredOutreach().find((row) => row.id === id);
    if (!record) {
      setMessage("This draft is not on this server, and this browser has no copy.");
      return;
    }
    const profileRaw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    let profile: unknown = null;
    try {
      profile = profileRaw ? JSON.parse(profileRaw) : null;
    } catch {
      profile = null;
    }
    persistOutreachRecord(record);
    void fetch("/api/outreach/hydrate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile, records: [record] }),
    }).then((res) => {
      if (res.ok) router.refresh();
      else setMessage("Could not restore the draft on this server.");
    });
  }, [id, router]);

  return (
    <main className="aagaz-page mx-auto max-w-xl px-4 py-16 text-sm text-muted-foreground">
      <p>{message}</p>
    </main>
  );
}