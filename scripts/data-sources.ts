import { SOURCE_REGISTRY } from "../src/lib/ingest/scrape/adapters";
for (const s of SOURCE_REGISTRY) console.log(`${s.id}\t${s.name}\t${s.baseUrl}\tpolicy=${s.policyStatus}\t${s.policyNotes}\tstarts=${s.startUrls.join(",")}`);
console.log("Skipped pending policy review: India Accelerator, Entrepreneur First, 500 Global, a16z, Accel, Sequoia — not implemented until robots/terms checked per-source.");
