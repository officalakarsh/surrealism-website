import { defineConfig } from "@playwright/test";

/**
 * End-to-end tests. Uses the locally installed Microsoft Edge (no browser
 * download). Runs against an already running dev server by default, or set
 * E2E_BASE_URL to test another deployment.
 */
export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  fullyParallel: false,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    channel: "msedge",
    trace: "retain-on-failure",
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: true, timeout: 120_000 },
});
