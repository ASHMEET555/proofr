"use client";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { persistFromUserProfile } from "@/lib/profile/snapshot";
import type { ProfileFact, UserProfile } from "@/lib/profile/types";

const KINDS = ["education","experience","skill","project","interest","achievement","raw"] as const;
function listToText(v: string[]) { return v.join("\n"); }
function textToList(v: string) {
  return v.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
}

export function ProfileEditor({ initial }: { initial: UserProfile | null }) {
  const [profile, setProfile] = useState<UserProfile | null>(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>(initial?.skills ?? []);
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState(""); const [editKind, setEditKind] = useState<string>("raw");
  const [newText, setNewText] = useState(""); const [newKind, setNewKind] = useState<string>("experience");
  const fileRef = useRef<HTMLInputElement>(null);
  const completeBits = [
    Boolean(profile?.fullName?.trim()),
    Boolean(profile?.headline?.trim()),
    skills.length > 0,
    Boolean(profile?.facts?.length),
    Boolean(profile?.industries?.length),
    Boolean(profile?.goals?.length),
    Boolean(profile?.locations?.length),
  ];
  const percent = Math.round((completeBits.filter(Boolean).length / completeBits.length) * 100);

  async function refresh() { const r = await fetch("/api/profile"); const d = await r.json() as { profile: UserProfile | null }; setProfile(d.profile); setSkills(d.profile?.skills ?? []); }
  async function uploadCv(file: File) {
    if (file.size > 5_000_000) { setMessage("File too large (max 5 MB)."); return; }
    setBusy(true); setMessage(null);
    const body = new FormData(); body.set("file", file);
    const res = await fetch("/api/profile/cv", { method: "POST", body });
    const data = await res.json() as { profile?: UserProfile; error?: string };
    setBusy(false);
    if (!res.ok) { setMessage(data.error ?? "Upload failed."); toast.error(data.error ?? "Upload failed."); return; }
    setProfile(data.profile ?? null); setSkills(data.profile?.skills ?? []);
    if (data.profile) persistFromUserProfile(data.profile);
    setMessage("CV parsed into profile facts."); toast.success("CV parsed into profile facts.");
  }
  async function loadSample() {
    setBusy(true); const res = await fetch("/api/profile/sample", { method: "POST" }); const data = await res.json() as { profile?: UserProfile; error?: string }; setBusy(false);
    if (!res.ok) { setMessage(data.error ?? "Sample load failed."); return; }
    setProfile(data.profile ?? null); setSkills(data.profile?.skills ?? []);
    if (data.profile) persistFromUserProfile(data.profile);
    setMessage("Loaded fictional Ananya Rao sample."); toast.success("Sample loaded.");
  }
  async function save(form: HTMLFormElement) {
    setBusy(true); setMessage(null);
    const fd = new FormData(form);
    const payload = { fullName: String(fd.get("fullName") ?? ""), headline: String(fd.get("headline") ?? ""), skills, goals: textToList(String(fd.get("goals") ?? "")), industries: textToList(String(fd.get("industries") ?? "")), locations: textToList(String(fd.get("locations") ?? "")) };
    const res = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json() as { profile?: UserProfile; error?: string }; setBusy(false);
    if (!res.ok) { setMessage(data.error ?? "Save failed."); return; }
    setProfile(data.profile ?? null);
    if (data.profile) persistFromUserProfile(data.profile);
    setMessage("Profile saved."); toast.success("Profile saved.");
  }
  async function factReq(url: string, method: string, body?: unknown) {
    setBusy(true);
    const res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json() as { error?: string }; setBusy(false);
    if (!res.ok) { toast.error(data.error ?? "Fact update failed."); return false; }
    await refresh();
    const latest = await fetch("/api/profile").then((r) => r.json()) as { profile: UserProfile | null };
    if (latest.profile) persistFromUserProfile(latest.profile);
    return true;
  }
  async function addFact() { if (await factReq("/api/profile/facts", "POST", { kind: newKind, text: newText })) { setNewText(""); toast.success("Fact added."); } }
  async function saveFact(id: string) { if (await factReq(`/api/profile/facts/${id}`, "PATCH", { kind: editKind, text: editText })) { setEditing(null); toast.success("Fact saved."); } }
  async function deleteFact(fact: ProfileFact) { if (!window.confirm(`Delete this ${fact.kind} fact? Existing email drafts keep their historical fact references.`)) return; if (await factReq(`/api/profile/facts/${fact.id}`, "DELETE")) toast.success("Fact deleted."); }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-3 text-sm">
        <span className="tabular font-medium">{percent}% complete</span>
        <div className="h-2 w-48 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-primary transition-all" style={{ width: `${percent}%` }} />
        </div>
        {profile?.updatedAt ? <span className="text-muted-foreground">Saved · {profile.updatedAt}</span> : null}
      </div>
      <section aria-label="CV upload">
        <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) void uploadCv(f); }}
          className={`rounded-2xl border-2 border-dashed p-6 text-center ${drag ? "border-primary bg-accent" : "border-border bg-muted/40"}`}>
          <p className="font-medium">Drop your CV here, or choose a file</p>
          <p className="mt-1 text-sm text-muted-foreground">PDF, DOCX, or TXT per extractor support · Max 5 MB · {profile?.cvFilename ? `Current: ${profile.cvFilename}` : "No CV uploaded yet"}</p>
          <input ref={fileRef} id="cv-upload" type="file" accept=".pdf,.docx,.txt,application/pdf" className="sr-only" disabled={busy}
            onChange={e => { const f = e.target.files?.[0]; if (f) void uploadCv(f); }} />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button type="button" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? "Working…" : profile?.cvFilename ? "Replace CV" : "Choose CV file"}</Button>
            <Button type="button" variant="outline" disabled={busy} data-testid="load-sample" onClick={() => void loadSample()}>Load sample CV</Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => void refresh()}>Refresh</Button>
          </div>
          <Label className="sr-only" htmlFor="cv-upload">CV upload</Label>
        </div>
        {message ? <p role="status" className="mt-3 text-sm text-muted-foreground">{message}</p> : null}
        <details className="mt-4 text-left">
          <summary className="cursor-pointer text-sm font-medium">Or paste CV / bio text</summary>
          <div className="mt-2 flex flex-col gap-2">
            <Textarea id="paste-cv" rows={6} placeholder="Paste resume or professional bio text you copied yourself…" aria-label="Paste CV text" />
            <Button type="button" variant="outline" className="w-fit" disabled={busy} onClick={async () => {
              const el = document.getElementById("paste-cv") as HTMLTextAreaElement | null;
              if (!el?.value.trim()) return;
              setBusy(true);
              const res = await fetch("/api/profile/paste", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: el.value }) });
              const data = await res.json() as { profile?: UserProfile; error?: string };
              setBusy(false);
              if (!res.ok) { setMessage(data.error ?? "Paste failed."); return; }
              setProfile(data.profile ?? null); setSkills(data.profile?.skills ?? []); setMessage("Pasted text parsed into profile facts. Review and edit facts below before relying on them."); toast.success("Pasted text parsed.");
            }}>Parse pasted text</Button>
          </div>
        </details>
      </section>

      <form key={`${profile?.updatedAt ?? "empty"}-${profile?.facts.length ?? 0}`} className="flex flex-col gap-5" onSubmit={e => { e.preventDefault(); void save(e.currentTarget); }}>
        <section className="grid gap-4 sm:grid-cols-2" aria-label="Profile information">
          <div className="grid gap-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" name="fullName" defaultValue={profile?.fullName ?? ""} /></div>
          <div className="grid gap-2"><Label htmlFor="headline">Professional headline</Label><Input id="headline" name="headline" defaultValue={profile?.headline ?? ""} /></div>
        </section>
        <div className="grid gap-2">
          <Label htmlFor="skill-input">Skills</Label>
          <div className="flex flex-wrap gap-1.5">{skills.map(s => <span key={s} className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs">{s}<button type="button" aria-label={`Remove skill ${s}`} className="min-h-5 min-w-5" onClick={() => setSkills(skills.filter(x => x !== s))}>×</button></span>)}</div>
          <div className="flex gap-2"><Input id="skill-input" value={skillInput} onChange={e => setSkillInput(e.target.value)} placeholder="Add a skill, press Add" onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); const v = skillInput.trim(); if (v && !skills.includes(v)) setSkills([...skills, v]); setSkillInput(""); } }} /><Button type="button" variant="outline" onClick={() => { const v = skillInput.trim(); if (v && !skills.includes(v)) setSkills([...skills, v]); setSkillInput(""); }}>Add skill</Button></div>
          <p className="text-xs text-muted-foreground">Skills are saved with Save profile below.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="grid gap-2"><Label htmlFor="goals">Career goals (one per line)</Label><Textarea id="goals" name="goals" rows={3} defaultValue={listToText(profile?.goals ?? [])} /></div>
          <div className="grid gap-2"><Label htmlFor="industries">Preferred industries (one per line)</Label><Textarea id="industries" name="industries" rows={3} defaultValue={listToText(profile?.industries ?? [])} /><p className="text-xs text-muted-foreground">Use existing values e.g. developer-tools, fintech, saas, ai.</p></div>
          <div className="grid gap-2"><Label htmlFor="locations">Preferred locations (one per line)</Label><Textarea id="locations" name="locations" rows={3} defaultValue={listToText(profile?.locations ?? [])} /></div>
        </div>
        <Button type="submit" disabled={busy} data-testid="profile-save" className="w-fit">Save profile</Button>
      </form>

      <section aria-label="Parsed facts" className="flex flex-col gap-3">
        <div><h2 className="text-lg font-semibold">Parsed facts</h2><p className="text-sm text-muted-foreground">Edit or delete individual facts. Edited CV facts become Manual — edited text is not claimed as verbatim CV extraction. Changes affect future matching and drafts; old drafts keep historical fact IDs.</p></div>
        {!profile?.facts?.length ? <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">Upload a CV or load the sample to see facts.</p> : (
          <ul className="flex flex-col gap-2">{profile.facts.map(fact => (
            <li key={fact.id} className="rounded-xl border bg-card p-3 text-sm shadow-sm">
              {editing === fact.id ? (
                <div className="flex flex-col gap-2">
                  <select aria-label="Fact kind" className="h-9 w-fit rounded-md border bg-card px-2" value={editKind} onChange={e => setEditKind(e.target.value)}>{KINDS.map(k => <option key={k} value={k}>{k}</option>)}</select>
                  <Textarea aria-label="Fact text" value={editText} onChange={e => setEditText(e.target.value)} rows={3} />
                  <div className="flex gap-2"><Button type="button" size="sm" disabled={busy} onClick={() => void saveFact(fact.id)}>Save fact</Button><Button type="button" size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button></div>
                </div>
              ) : (
                <div className="flex flex-wrap items-start gap-2">
                  <div className="min-w-0 flex-1"><div className="mb-1.5 flex flex-wrap gap-1.5"><Badge variant="secondary">{fact.kind}</Badge><Badge variant="outline">{fact.source === "cv" ? "CV" : "Manual"}</Badge></div><p className="leading-6">{fact.text}</p></div>
                  <Button type="button" size="sm" variant="outline" onClick={() => { setEditing(fact.id); setEditText(fact.text); setEditKind(fact.kind); }}>Edit</Button>
                  <Button type="button" size="sm" variant="ghost" className="text-destructive" onClick={() => void deleteFact(fact)}>Delete</Button>
                </div>
              )}
            </li>))}</ul>
        )}
        <div className="rounded-xl border bg-card p-4">
          <h3 className="text-sm font-medium">Add a fact manually</h3>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <select aria-label="New fact kind" className="h-9 rounded-md border bg-card px-2 text-sm" value={newKind} onChange={e => setNewKind(e.target.value)}>{KINDS.map(k => <option key={k} value={k}>{k}</option>)}</select>
            <Input aria-label="New fact text" value={newText} onChange={e => setNewText(e.target.value)} placeholder="e.g. Built a React analytics dashboard" className="flex-1" />
            <Button type="button" disabled={busy || !newText.trim()} onClick={() => void addFact()}>Add fact</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
