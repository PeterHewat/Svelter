import { defineConfig, devices } from "@playwright/test";
import { webDevOrigin } from "@repo/config/dev-ports";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  clerkPublishableKeyForE2E,
  isPlaywrightUiOnly,
} from "./tests/helpers/e2e-auth-config";

const webRoot = import.meta.dirname;

/**
 * Merges `KEY=value` lines from a dotenv file into `process.env` (does not override existing).
 *
 * @param filename - Env file name (e.g. `.env.local`)
 */
function loadEnvFile(filename: string): void {
  const path = resolve(webRoot, filename);
  if (!existsSync(path)) return;

  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const m = trimmed.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    const key = m[1]!;
    if (process.env[key] !== undefined) continue;
    let value = m[2]!.trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile(".env.local");

const isCI = !!process.env.CI;
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? webDevOrigin;
const clerkPublishableKey = clerkPublishableKeyForE2E();
const convexUrl =
  process.env.PUBLIC_CONVEX_URL ??
  (isPlaywrightUiOnly() ? "https://test-project.convex.cloud" : "");
const uiOnly = isPlaywrightUiOnly();

/** Signed-out suites, run in Chromium and Firefox. */
const uiTestMatch = /(home|routing|accessibility)\.e2e\.ts/;
const uiProjects = [
  { name: "ui", testMatch: uiTestMatch, use: { ...devices["Desktop Chrome"] } },
  {
    name: "firefox",
    testMatch: uiTestMatch,
    use: { ...devices["Desktop Firefox"] },
  },
];

const playwrightProjects = [
  ...uiProjects,
  {
    name: "clerk setup",
    testMatch: /clerk\.setup\.ts/,
  },
  {
    name: "tasks",
    testMatch: /tasks\.e2e\.ts/,
    use: { ...devices["Desktop Chrome"] },
    dependencies: ["clerk setup"],
  },
];

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.e2e.ts",
  updateSnapshots: "missing",
  maxFailures: isCI ? 5 : undefined,
  retries: isCI ? 1 : 0,
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: isCI ? "off" : "retain-on-failure",
    // Theme toggles skip View Transitions when reduced motion is preferred.
    contextOptions: {
      reducedMotion: "reduce",
    },
  },
  projects: uiOnly ? uiProjects : playwrightProjects,
  webServer: {
    command: "bun run dev",
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 120_000,
    env: {
      ...process.env,
      PUBLIC_CONVEX_URL: convexUrl,
      CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY ?? "",
      PUBLIC_CLERK_PUBLISHABLE_KEY: clerkPublishableKey ?? "",
      ...(clerkPublishableKey
        ? { CLERK_PUBLISHABLE_KEY: clerkPublishableKey }
        : {}),
    },
  },
  reporter: isCI
    ? [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]]
    : [["list"]],
});
