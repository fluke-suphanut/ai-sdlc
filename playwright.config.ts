import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3106";
const browserChannel = process.platform === "win32" ? "msedge" : undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never", title: "NovaTrend E2E regression" }],
  ],
  outputDir: "test-results/playwright",
  use: {
    baseURL,
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: browserChannel } },
    { name: "mobile", testMatch: "**/shopping-flow.spec.ts", use: { ...devices["Pixel 5"], channel: browserChannel } },
  ],
  webServer: {
    command: "npm run build && npm run start -- --port 3106",
    url: baseURL,
    timeout: 120_000,
    reuseExistingServer: false,
    env: { NOVATREND_DB_PATH: join(process.cwd(), "test-results", "playwright", "storefront.sqlite") },
  },
});
