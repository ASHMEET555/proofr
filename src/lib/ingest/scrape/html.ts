export function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, " ").trim();
}
export function pageTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? stripHtml(m[1]) || null : null;
}
export function extractLinks(html: string, baseUrl: string): Array<{ href: string; text: string }> {
  const out: Array<{ href: string; text: string }> = [];
  const re = /<a\s[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    try { out.push({ href: new URL(m[1], baseUrl).toString(), text: stripHtml(m[2]) }); } catch { /* ignore malformed */ }
  }
  return out;
}
export function sameDomainLinks(html: string, baseUrl: string, keywords: string[]): string[] {
  const host = new URL(baseUrl).hostname;
  const seen = new Set<string>();
  for (const link of extractLinks(html, baseUrl)) {
    try {
      const u = new URL(link.href);
      if (u.hostname !== host) continue;
      const hay = `${u.pathname} ${link.text}`.toLowerCase();
      if (keywords.some((k) => hay.includes(k))) seen.add(u.toString());
    } catch { /* ignore */ }
  }
  return [...seen];
}

export type ExtractedFounder = { name: string; role: string; evidence: string };

const NAME = "[A-Z][a-z]+(?:\\s+[A-Z][a-z]+){1,3}";
export function extractFoundersFromText(text: string): ExtractedFounder[] {
  const found = new Map<string, ExtractedFounder>();
  const add = (name: string, role: string, evidence: string) => {
    const clean = name.replace(/\s+/g, " ").trim();
    if (clean.length < 4 || /^(The|Our|Meet|Team|Company)$/i.test(clean)) return;
    if (!found.has(clean.toLowerCase())) found.set(clean.toLowerCase(), { name: clean, role, evidence: evidence.slice(0, 300) });
  };
  for (const m of text.matchAll(new RegExp(`Founded by\\s+(${NAME}(?:\\s*(?:,|and)\\s*${NAME})*)`, "g")))
    for (const n of m[1].split(/\s*(?:,|and)\s*/)) add(n, "Founder", m[0]);
  for (const m of text.matchAll(new RegExp(`Co-founded by\\s+(${NAME}(?:\\s*(?:,|and)\\s*${NAME})*)`, "g")))
    for (const n of m[1].split(/\s*(?:,|and)\s*/)) add(n, "Co-founder", m[0]);
  for (const m of text.matchAll(new RegExp(`(${NAME})\\s*[,\\-–—|]\\s*(Co-?[Ff]ounder|Founder)(?![a-z])`, "g")))
    add(m[1], m[2].toLowerCase().startsWith("co") ? "Co-founder" : "Founder", m[0]);
  for (const m of text.matchAll(new RegExp(`(${NAME})\\s*\\(([Cc]o-?founder)\\)`, "g")))
    add(m[1], "Co-founder", m[0]);
  // CEO/CTO alone intentionally NOT matched.
  return [...found.values()];
}
