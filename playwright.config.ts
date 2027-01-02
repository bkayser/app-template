import { defineConfig, devices } from "@playwright/test";
import { E2E_AUTH_SECRET, E2E_DB, E2E_PORT } from "./e2e/env";

// PW_CHANNEL=chrome uses the installed Google Chrome instead of Playwright's Chromium.
const browser = { channel: process.env.PW_CHANNEL || "chromium" };

/**
 * End-to-end tests against a throwaway database (app_test), on their own dev server
 * (port 3100, .next-e2e) so they can run beside `npm run dev`. Email is off: the server
 * prints messages instead of sending them.
 *
 *   npm run test:e2e      (needs `npm run db:up`)
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  // Generous: the dev server compiles each page on its first visit.
  timeout: 120_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: `http://localhost:${E2E_PORT}`,
    trace: "retain-on-failure",
    navigationTimeout: 30_000,
    actionTimeout: 15_000,
  },
  // In order, on one database: flows.spec.ts tells its story first, then the phone checks look around.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], ...browser }, testIgnore: "phone.spec.ts" },
    { name: "phone", use: { ...devices["Pixel 7"], ...browser }, testMatch: "phone.spec.ts" },
  ],
  webServer: {
    command: `npx next dev --port ${E2E_PORT}`,
    url: `http://localhost:${E2E_PORT}/sign-in`,
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: "pipe",
    env: {
      DATABASE_URL: E2E_DB,
      DATABASE_URL_UNPOOLED: E2E_DB,
      BETTER_AUTH_URL: `http://localhost:${E2E_PORT}`,
      BETTER_AUTH_SECRET: E2E_AUTH_SECRET,
      NEXT_DIST_DIR: ".next-e2e",
      // Explicitly empty: Next keeps these empty rather than reading .env.local, so nothing is sent.
      RESEND_API_KEY: "",
      DEV_EMAIL_OVERRIDE: "",
      APP_ENV: "",
      VERCEL_ENV: "",
      GOOGLE_CLIENT_ID: "",
      GOOGLE_CLIENT_SECRET: "",
    },
  },
});
