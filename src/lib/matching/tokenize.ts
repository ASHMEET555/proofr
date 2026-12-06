const STOP = new Set([
  "and",
  "the",
  "for",
  "with",
  "from",
  "that",
  "this",
  "into",
  "about",
  "have",
  "has",
  "are",
  "was",
  "were",
  "will",
  "your",
  "our",
  "their",
]);

export function tokenize(input: string): Set<string> {
  const tokens = input
    .toLowerCase()
    .split(/[^a-z0-9+#]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !STOP.has(t));
  return new Set(tokens);
}

export function overlapStrings(a: string[], b: Set<string>): string[] {
  const hits: string[] = [];
  for (const item of a) {
    const normalized = item.trim();
    if (!normalized) continue;
    const parts = tokenize(normalized);
    for (const part of parts) {
      if (b.has(part)) hits.push(normalized);
      break;
    }
    if (tokenize(normalized).size > 0) {
      for (const part of tokenize(normalized)) {
        if (b.has(part) && !hits.includes(normalized)) hits.push(normalized);
      }
    }
  }
  return [...new Set(hits)];
}

export function jaccard(a: Set<string>, b: Set<string>): { score: number; shared: string[] } {
  if (a.size === 0 || b.size === 0) return { score: 0, shared: [] };
  const shared = [...a].filter((t) => b.has(t));
  const union = new Set([...a, ...b]);
  return { score: shared.length / union.size, shared };
}