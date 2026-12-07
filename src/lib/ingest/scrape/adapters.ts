import { extractLinks, stripHtml } from "./html";

export type DiscoveredCompany = { name: string; website: string | null; description: string | null; location: string | null; country: string | null; batch: string | null; sourceUrl: string; industry: string | null };
export type SourceAdapter = { id: string; name: string; baseUrl: string; startUrls: string[]; policyStatus: string; policyNotes: string; parse: (html: string, pageUrl: string) => DiscoveredCompany[] };

function genericParse(pageUrl: string) {
  return (html: string): DiscoveredCompany[] => {
    const text = stripHtml(html);
    const out: DiscoveredCompany[] = []; const seen = new Set<string>();
    for (const link of extractLinks(html, pageUrl)) {
      // Company cards typically link externally or to a company detail path; keep detail links as source, external as website.
      const isDetail = /\/(companies|company|portfolio|startups)\//i.test(link.href);
      const name = link.text.trim();
      if (!name || name.length < 2 || name.length > 60 || seen.has(name.toLowerCase())) continue;
      if (/^(home|about|portfolio|investors|companies|startups|team|careers|blog|contact|podcasts?|events?|news|apply|login|sign ?up)$/i.test(name)) continue;
      if (!isDetail && new URL(link.href).hostname === new URL(pageUrl).hostname) continue;
      seen.add(name.toLowerCase());
      out.push({ name, website: isDetail ? null : link.href, description: null, location: /india|bengaluru|bangalore|mumbai|delhi|hyderabad|pune|chennai/i.test(text) ? null : null, country: null, batch: null, sourceUrl: isDetail ? link.href : pageUrl, industry: null });
    }
    return out;
  };
}

export const SOURCE_REGISTRY: SourceAdapter[] = [
  { id: "yc", name: "Y Combinator", baseUrl: "https://www.ycombinator.com", startUrls: ["https://www.ycombinator.com/companies/"], policyStatus: "check-robots-at-runtime", policyNotes: "Public directory. Runtime robots.txt check per URL in fetchPage. No login, no hidden API.", parse: (h, u) => genericParse(u)(h) },
  { id: "antler-india", name: "Antler India", baseUrl: "https://india.antler.co", startUrls: ["https://india.antler.co/"], policyStatus: "check-robots-at-runtime", policyNotes: "Public pages only. Runtime robots check. Founder only if explicitly stated.", parse: (h, u) => genericParse(u)(h) },
  { id: "antler-global", name: "Antler Global Portfolio", baseUrl: "https://www.antler.co", startUrls: ["https://www.antler.co/portfolio/"], policyStatus: "check-robots-at-runtime", policyNotes: "Public portfolio. Runtime robots check.", parse: (h, u) => genericParse(u)(h) },
];
export function getSource(id: string) { return SOURCE_REGISTRY.find((s) => s.id === id); }
