import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { robotsAllows } from "./robots";

export type FetchResult = { url: string; status: number; text: string; fromCache: boolean };
const cacheDir = path.join(process.cwd(), ".cache", "ingest");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function fetchPage(url: string, opts: { timeoutMs?: number; retries?: number; delayMs?: number; maxBytes?: number; useCache?: boolean; fetchFn?: typeof fetch } = {}): Promise<FetchResult> {
  const fetchFn = opts.fetchFn ?? fetch;
  const key = createHash("sha256").update(url).digest("hex");
  const cacheFile = path.join(cacheDir, `${key}.json`);
  if (opts.useCache !== false && existsSync(cacheFile)) {
    const cached = JSON.parse(readFileSync(cacheFile, "utf8")) as FetchResult;
    return { ...cached, fromCache: true };
  }
  // robots check (fail-closed only on explicit disallow; unreachable robots.txt does not block)
  try {
    const robotsUrl = new URL("/robots.txt", url).toString();
    const r = await fetchFn(robotsUrl, { signal: AbortSignal.timeout(opts.timeoutMs ?? 10_000) });
    if (r.ok && !robotsAllows(await r.text(), url)) throw new Error(`Robots disallows ${url}`);
  } catch (e) { if (e instanceof Error && e.message.startsWith("Robots")) throw e; }
  if (opts.delayMs) await sleep(opts.delayMs);
  let lastError: unknown;
  for (let attempt = 0; attempt <= (opts.retries ?? 1); attempt++) {
    try {
      const res = await fetchFn(url, { headers: { "user-agent": "AagazBot/1.0 (local research; contact via project repo)" }, signal: AbortSignal.timeout(opts.timeoutMs ?? 10_000), redirect: "follow" });
      if (res.status === 403 || res.status === 401 || res.status === 429) throw new Error(`Fetch refused HTTP ${res.status} for ${url}`);
      const text = await res.text();
      if (text.length > (opts.maxBytes ?? 1_000_000)) throw new Error(`Response too large for ${url}`);
      const result: FetchResult = { url, status: res.status, text, fromCache: false };
      if (res.ok && opts.useCache !== false) { mkdirSync(cacheDir, { recursive: true }); writeFileSync(cacheFile, JSON.stringify(result)); }
      return result;
    } catch (e) { lastError = e; if (attempt < (opts.retries ?? 1)) await sleep(300 * (attempt + 1)); }
  }
  throw lastError instanceof Error ? lastError : new Error(`Fetch failed for ${url}`);
}
