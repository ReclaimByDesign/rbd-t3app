import { defineConfig } from "@playwright/test";

/**
 * [spine] Smoke config — the dispatch engine's acceptance gate (`pnpm smoke`).
 * Assumes a production build exists (scripts/smoke.sh handles that).
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: process.env.SMOKE_BASE_URL ?? "http://localhost:3000",
  },
  webServer: {
    command: "pnpm start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
