import { databasePath } from "../src/lib/config";
import { seedDataset } from "../src/lib/db/seed";
import { loadEnvFile } from "./env";

loadEnvFile();

try {
  const result = seedDataset({
    dataDir: "data",
    databasePath: databasePath(),
    mode: "seed",
  });
  console.log(
    `Seeded ${result.startups} startups, ${result.founders} founders, ${result.evidence} evidence rows.`,
  );
  for (const item of result.normalizations) {
    console.log(`Normalized ${item.id} domain ${item.from} -> ${item.to}`);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
