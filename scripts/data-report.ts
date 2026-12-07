import { databasePath } from "../src/lib/config";
import { extendedQuality, writeQualityReport } from "../src/lib/db/report";
import { loadEnvFile } from "./env";

loadEnvFile();

try {
  const report = writeQualityReport(databasePath());
  console.log(JSON.stringify({ ...report, extended: extendedQuality(databasePath()) }, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
