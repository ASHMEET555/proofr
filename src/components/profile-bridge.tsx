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
    if (!raw) return;
    void fetch("/api/profile/hydrate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: raw,
    }).then((res) => {
      if (res.ok) router.refresh();
    });
  }, [router]);

  return null;
}