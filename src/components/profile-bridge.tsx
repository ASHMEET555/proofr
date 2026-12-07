"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { PROFILE_STORAGE_KEY } from "@/lib/profile/snapshot";

export function ProfileBridge() {
  const router = useRouter();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    const outreachRaw = window.localStorage.getItem("aagaz_outreach_v1");
    if (!raw && !outreachRaw) return;
    let profile: unknown = null;
    let records: unknown[] = [];
    try {
      profile = raw ? JSON.parse(raw) : null;
      records = outreachRaw ? JSON.parse(outreachRaw) : [];
    } catch {
      return;
    }
    void fetch("/api/outreach/hydrate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile, records }),
    }).then((res) => {
      if (res.ok) router.refresh();
    });
  }, [router]);

  return null;
}