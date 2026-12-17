import {
  E2E_MIN_PASSWORD_LENGTH,
  isE2eProvisionerEmail,
  isPlaceholderE2eEmail,
} from "@repo/config/e2e-auth";
import { isPlaceholderEnvValue } from "@repo/config/env-placeholders";

/** Error message when authenticated tasks E2E env is incomplete. */
export const tasksE2EEnvMessage =
  "Set PUBLIC_CONVEX_URL, E2E_USER_EMAIL, E2E_USER_PASSWORD and E2E_AUTH_PROVISION_SECRET in apps/web/.env.local (bun run setup writes them) — see docs/development.md#e2e-tests-playwright";

/**
 * Returns human-readable issues when tasks E2E env is missing or misconfigured.
 */
export function getTasksE2EConfigIssues(): string[] {
  if (process.env.PLAYWRIGHT_UI_ONLY === "1") {
    return [];
  }

  const issues: string[] = [];
  const convexUrl = process.env.PUBLIC_CONVEX_URL?.trim();
  const email = process.env.E2E_USER_EMAIL?.trim();
  const password = process.env.E2E_USER_PASSWORD?.trim() ?? "";
  const secret = process.env.E2E_AUTH_PROVISION_SECRET?.trim();

  if (!convexUrl || isPlaceholderEnvValue(convexUrl)) {
    issues.push("PUBLIC_CONVEX_URL is missing or still a placeholder");
  }

  if (!email || isPlaceholderE2eEmail(email)) {
    issues.push("E2E_USER_EMAIL is missing or still a placeholder");
  } else if (!isE2eProvisionerEmail(email)) {
    issues.push(
      "E2E_USER_EMAIL must be an e2e.test@… address (the dev deployment only resets that account)",
    );
  }

  if (password.length < E2E_MIN_PASSWORD_LENGTH) {
    issues.push(
      `E2E_USER_PASSWORD is missing or shorter than ${E2E_MIN_PASSWORD_LENGTH} characters`,
    );
  }

  if (!secret || isPlaceholderEnvValue(secret)) {
    issues.push("E2E_AUTH_PROVISION_SECRET is missing or still a placeholder");
  }

  return issues;
}

/**
 * Returns true when Convex and E2E account env is set for authenticated tasks E2E.
 */
export function isTasksE2EConfigured(): boolean {
  return getTasksE2EConfigIssues().length === 0;
}

/**
 * When true, Playwright runs only the signed-out specs (no tasks suite).
 */
export function isPlaywrightUiOnly(): boolean {
  if (process.env.PLAYWRIGHT_UI_ONLY === "1") return true;
  if (process.env.PLAYWRIGHT_UI_ONLY === "0") return false;
  return !isTasksE2EConfigured();
}

/**
 * Converts a Convex cloud deployment URL to the HTTP actions (`.convex.site`) origin.
 *
 * @param convexCloudUrl - `PUBLIC_CONVEX_URL` value
 */
export function convexSiteUrlForE2E(convexCloudUrl: string): string {
  const url = new URL(convexCloudUrl);
  if (url.hostname.endsWith(".convex.cloud")) {
    url.hostname = url.hostname.replace(".convex.cloud", ".convex.site");
  }
  return url.origin;
}

/**
 * Verifies the linked Convex dev deployment has pushed functions (HTTP actions).
 *
 * Tasks E2E needs Convex auth (`auth.config.ts` + `/auth/anonymous`). When functions
 * were never pushed, the app stays on "Loading..." and Playwright times out on the
 * Tasks heading.
 *
 * @throws When the deployment is unreachable or HTTP actions are not enabled
 */
export async function verifyConvexDeploymentForTasksE2E(): Promise<void> {
  const convexUrl = process.env.PUBLIC_CONVEX_URL?.trim();
  if (!convexUrl || isPlaceholderEnvValue(convexUrl)) {
    return;
  }

  const siteUrl = convexSiteUrlForE2E(convexUrl);
  const origin =
    process.env.PLAYWRIGHT_BASE_URL?.trim() ?? "http://localhost:3000";

  let response: Response;
  try {
    response = await fetch(`${siteUrl}/auth/anonymous`, {
      method: "OPTIONS",
      headers: {
        Origin: origin,
        "Access-Control-Request-Method": "POST",
      },
    });
  } catch (error) {
    throw new Error(
      `Cannot reach Convex HTTP actions at ${siteUrl}: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }

  const body = await response.text();
  if (response.status === 404 && body.includes("HTTP actions")) {
    throw new Error(
      "Convex deployment does not have HTTP actions enabled — push functions with `bun run dev:convex` from the repo root (see docs/getting-started.md)",
    );
  }

  if (!response.ok && response.status !== 200 && response.status !== 204) {
    throw new Error(
      `Convex anonymous auth preflight failed (${response.status}) at ${siteUrl}/auth/anonymous`,
    );
  }
}

/** Saved browser state of the signed-in E2E account (gitignored). */
export const E2E_AUTH_STATE = new URL(
  "../../playwright/.auth/user.json",
  import.meta.url,
).pathname;
