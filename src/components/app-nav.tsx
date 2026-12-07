"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Overview", key: "1", icon: "◈" },
  { href: "/profile", label: "My Profile", key: "2", icon: "◎" },
  { href: "/discover", label: "Discover Founders", key: "3", icon: "⌕" },
  { href: "/outreach", label: "Outreach", key: "4", icon: "✉" },
  { href: "/data-quality", label: "Data Quality", key: "5", icon: "▦" },
];

export function AppNav({ draftCount = 0, children }: { draftCount?: number; children?: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [cmd, setCmd] = useState(false);
  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd(v => !v); }
      if (e.key === "Escape") { setCmd(false); setOpen(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) { setPrevPath(pathname); setOpen(false); }

  const results = links.filter(l => l.label.toLowerCase().includes(query.toLowerCase()));
  const nav = (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      <p className="px-3 pb-1 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">Workspace</p>
      {links.map(l => {
        const active = l.href === "/" ? pathname === "/" : pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"}`}>
            <span aria-hidden>{l.icon}</span>
            {!collapsed && <span className="flex-1">{l.label}</span>}
            {!collapsed && l.href === "/outreach" && draftCount > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground tabular">{draftCount}</span>}
            {!collapsed && <kbd className="hidden text-[10px] text-muted-foreground lg:inline">⌘{l.key}</kbd>}
          </Link>
        );
      })}
      <div className="mt-6 rounded-xl border bg-card p-3 text-xs leading-5 text-muted-foreground">
        {!collapsed && <><p className="font-medium text-foreground">Thoughtful, not bulk.</p><p>Drafts never email founders. Test sends are simulation or your configured test inbox only.</p></>}
      </div>
    </nav>
  );

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur lg:px-6">
        <button className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border bg-card md:hidden" aria-label="Open navigation" onClick={() => setOpen(true)}>☰</button>
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm text-primary-foreground">Aa</span>
          <span className="text-base">Aagaz</span>
        </Link>
        <span className="hidden rounded-full border bg-card px-2.5 py-1 text-xs text-muted-foreground sm:inline">Startup career intelligence</span>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setCmd(true)} className="flex min-h-10 items-center gap-2 rounded-lg border bg-card px-3 text-sm text-muted-foreground hover:text-foreground" aria-label="Open command menu">
            <span aria-hidden>⌕</span><span className="hidden sm:inline">Search or jump to…</span><kbd className="hidden rounded border px-1 text-[10px] md:inline">Ctrl K</kbd>
          </button>
          <Link href="/profile" className="hidden min-h-10 items-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground sm:inline-flex">My Profile</Link>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button className="absolute inset-0 bg-black/40" aria-label="Close navigation" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-sidebar p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between"><span className="font-semibold">Aagaz</span><button className="min-h-11 min-w-11 rounded-lg border bg-card" onClick={() => setOpen(false)} aria-label="Close">✕</button></div>
            {nav}
          </div>
        </div>
      )}

      <div className="flex items-stretch">
      <aside className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 self-start border-r bg-sidebar p-3 md:block ${collapsed ? "w-[76px]" : "w-64"}`}>
        <button className="mb-3 min-h-9 rounded-lg border bg-card px-2 text-xs" onClick={() => setCollapsed(v => !v)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? "»" : "« Collapse"}</button>
        {nav}
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
      </div>

      {cmd && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Command menu">
          <div className="w-full max-w-lg rounded-xl border bg-card shadow-xl">
            <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Go to…" aria-label="Command search"
              className="w-full rounded-t-xl border-b bg-transparent px-4 py-3 text-sm outline-none"
              onKeyDown={e => { if (e.key === "Enter" && results[0]) { router.push(results[0].href); setCmd(false); } }} />
            <ul className="p-2">
              {results.map(l => <li key={l.href}><button className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm hover:bg-accent" onClick={() => { router.push(l.href); setCmd(false); }}>{l.label}<span className="ml-auto text-xs text-muted-foreground">{l.href}</span></button></li>)}
              {results.length === 0 && <li className="px-3 py-2 text-sm text-muted-foreground">No matching page.</li>}
            </ul>
            <p className="border-t px-4 py-2 text-xs text-muted-foreground">Enter opens first result · Esc closes</p>
          </div>
        </div>
      )}
    </>
  );
}
