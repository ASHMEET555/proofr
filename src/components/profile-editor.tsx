"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import type { UserProfile } from "@/lib/profile/types";

type Props = {
  initial: UserProfile | null;
};

function listToText(values: string[]): string {
  return values.join("\n");
}

function textToList(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function ProfileEditor({ initial }: Props) {
  const [profile, setProfile] = useState<UserProfile | null>(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch("/api/profile");
    const data = (await res.json()) as { profile: UserProfile | null };
    setProfile(data.profile);
  }

  async function uploadCv(file: File) {
    setBusy(true);
    setMessage(null);
    const body = new FormData();
    body.set("file", file);
    const res = await fetch("/api/profile/cv", { method: "POST", body });
    const data = (await res.json()) as { profile?: UserProfile; error?: string };
    setBusy(false);
    if (!res.ok) {
      setMessage(data.error ?? "Upload failed.");
      return;
    }
    setProfile(data.profile ?? null);
    setMessage("CV parsed into profile facts.");
  }

  async function loadSample() {
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/profile/sample", { method: "POST" });
    const data = (await res.json()) as { profile?: UserProfile; error?: string };
    setBusy(false);
    if (!res.ok) {
      setMessage(data.error ?? "Sample load failed.");
      return;
    }
    setProfile(data.profile ?? null);
    setMessage("Loaded fictional Ananya Rao sample.");
  }

  async function save(form: HTMLFormElement) {
    setBusy(true);
    setMessage(null);
    const fd = new FormData(form);
    const payload = {
      fullName: String(fd.get("fullName") ?? ""),
      headline: String(fd.get("headline") ?? ""),
      skills: textToList(String(fd.get("skills") ?? "")),
      goals: textToList(String(fd.get("goals") ?? "")),
      industries: textToList(String(fd.get("industries") ?? "")),
      locations: textToList(String(fd.get("locations") ?? "")),
    };
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { profile?: UserProfile; error?: string };
    setBusy(false);
    if (!res.ok) {
      setMessage(data.error ?? "Save failed.");
      return;
    }
    setProfile(data.profile ?? null);
    setMessage("Profile saved.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        <Label className="sr-only" htmlFor="cv-upload">
          CV upload
        </Label>
        <Input
          id="cv-upload"
          type="file"
          accept=".pdf,.docx,.txt,application/pdf"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void uploadCv(file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          data-testid="load-sample"
          onClick={() => void loadSample()}
        >
          Load sample CV
        </Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={() => void refresh()}>
          Refresh
        </Button>
      </div>
      {message ? <p className="text-sm text-muted-foreground">{message}</p> : null}
      <form
        key={profile?.updatedAt ?? "empty"}
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          void save(event.currentTarget);
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="fullName">Name</Label>
          <Input id="fullName" name="fullName" defaultValue={profile?.fullName ?? ""} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="headline">Headline</Label>
          <Input id="headline" name="headline" defaultValue={profile?.headline ?? ""} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="skills">Skills (one per line)</Label>
          <Textarea id="skills" name="skills" rows={4} defaultValue={listToText(profile?.skills ?? [])} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="goals">Goals (one per line)</Label>
          <Textarea id="goals" name="goals" rows={3} defaultValue={listToText(profile?.goals ?? [])} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="industries">Industries (one per line)</Label>
          <Textarea
            id="industries"
            name="industries"
            rows={2}
            defaultValue={listToText(profile?.industries ?? [])}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="locations">Locations (one per line)</Label>
          <Textarea
            id="locations"
            name="locations"
            rows={2}
            defaultValue={listToText(profile?.locations ?? [])}
          />
        </div>
        <Button type="submit" disabled={busy} data-testid="profile-save">
          Save profile
        </Button>
      </form>
      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">Parsed facts</h2>
        {!profile?.facts?.length ? (
          <p className="text-sm text-muted-foreground">Upload a CV or load the sample to see facts.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {profile.facts.map((fact) => (
              <li key={fact.id} className="rounded-md border p-3 text-sm leading-6">
                <Badge variant="secondary" className="mb-2">
                  {fact.kind}
                </Badge>
                <p>{fact.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}