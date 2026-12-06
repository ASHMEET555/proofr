import { databasePath } from "../src/lib/config";
import { seedDataset } from "../src/lib/db/seed";
import { loadEnvFile } from "./env";

loadEnvFile();

try {
  const result = seedDataset({
    dataDir: "data",
    databasePath: databasePath(),
    mode: "reset",
  });
  console.log(
    `Reset database and seeded ${result.startups} startups, ${result.founders} founders, ${result.evidence} evidence rows.`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
