import { afterEach, describe, expect, it } from "vitest";

import {
  getTasksE2EConfigIssues,
  isPlaywrightUiOnly,
  isTasksE2EConfigured,
} from "./e2e-auth-config";

const ENV_KEYS = [
  "PUBLIC_CONVEX_URL",
  "E2E_USER_EMAIL",
  "E2E_USER_PASSWORD",
  "E2E_AUTH_PROVISION_SECRET",
  "PLAYWRIGHT_UI_ONLY",
] as const;

function setValidE2EEnv(): void {
  process.env.PUBLIC_CONVEX_URL = "https://happy-animal-123.convex.cloud";
  process.env.E2E_USER_EMAIL = "e2e.test@example.org";
  process.env.E2E_USER_PASSWORD = "correct-horse-battery";
  process.env.E2E_AUTH_PROVISION_SECRET = "provision-secret";
}

describe("e2e-auth", () => {
  afterEach(() => {
    for (const key of ENV_KEYS) {
      delete process.env[key];
    }
  });

  it("reports placeholder env issues", () => {
    process.env.PUBLIC_CONVEX_URL = "https://your-project.convex.cloud";
    process.env.E2E_USER_EMAIL = "e2e.test@your-domain.com";
    process.env.E2E_USER_PASSWORD = "short";

    const issues = getTasksE2EConfigIssues();
    expect(issues.some((issue) => issue.includes("PUBLIC_CONVEX_URL"))).toBe(
      true,
    );
    expect(issues.some((issue) => issue.includes("E2E_USER_EMAIL"))).toBe(true);
    expect(issues.some((issue) => issue.includes("E2E_USER_PASSWORD"))).toBe(
      true,
    );
    expect(
      issues.some((issue) => issue.includes("E2E_AUTH_PROVISION_SECRET")),
    ).toBe(true);
    expect(isTasksE2EConfigured()).toBe(false);
  });

  it("accepts valid development env", () => {
    setValidE2EEnv();
    expect(getTasksE2EConfigIssues()).toEqual([]);
    expect(isTasksE2EConfigured()).toBe(true);
  });

  it("accepts default E2E email when no apex domain is configured", () => {
    setValidE2EEnv();
    process.env.E2E_USER_EMAIL = "e2e.test@example.com";
    expect(getTasksE2EConfigIssues()).toEqual([]);
    expect(isTasksE2EConfigured()).toBe(true);
  });

  it("honors PLAYWRIGHT_UI_ONLY override", () => {
    setValidE2EEnv();
    process.env.PLAYWRIGHT_UI_ONLY = "1";
    expect(isPlaywrightUiOnly()).toBe(true);
    expect(getTasksE2EConfigIssues()).toEqual([]);
    process.env.PLAYWRIGHT_UI_ONLY = "0";
    expect(isPlaywrightUiOnly()).toBe(false);
  });
});
