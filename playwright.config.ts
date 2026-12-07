import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:4173",
    browserName: "chromium",
  },
  webServer: {
    command: "npx tsx scripts/e2e-webserver.ts",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      ...process.env,
      DATABASE_PATH: "data/e2e.db",
      OUTREACH_MODE: "simulation",
      ALLOWED_TEST_EMAIL: "tester@example.com",
    },
  },
});
