import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";

import { test as setup } from "@playwright/test";
import { webDevOrigin } from "@repo/config/dev-ports";

import {
  getTasksE2EConfigIssues,
  isTasksE2EConfigured,
  provisionE2EUser,
  signInThroughDialog,
  tasksE2EEnvMessage,
  verifyConvexDeploymentForTasksE2E,
} from "./helpers/e2e-auth";
import { E2E_AUTH_STATE } from "./helpers/e2e-auth-config";

setup("sign in the E2E account", async ({ page }) => {
  setup.setTimeout(60_000);
  if (!isTasksE2EConfigured()) {
    const issues = getTasksE2EConfigIssues();
    throw new Error(issues.length > 0 ? issues.join(" ") : tasksE2EEnvMessage);
  }
  await verifyConvexDeploymentForTasksE2E();

  const email = process.env.E2E_USER_EMAIL!.trim();
  const password = process.env.E2E_USER_PASSWORD!.trim();
  await provisionE2EUser({
    convexUrl: process.env.PUBLIC_CONVEX_URL!.trim(),
    origin: process.env.PLAYWRIGHT_BASE_URL?.trim() || webDevOrigin,
    email,
    password,
    provisionSecret: process.env.E2E_AUTH_PROVISION_SECRET!.trim(),
  });

  await signInThroughDialog(page, email, password);
  await mkdir(dirname(E2E_AUTH_STATE), { recursive: true });
  await page.context().storageState({ path: E2E_AUTH_STATE });
});
