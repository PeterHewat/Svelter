import { expect, type Page } from "@playwright/test";
import {
  E2E_PROVISION_SECRET_HEADER,
  isE2eProvisionerEmail,
} from "@repo/config/e2e-auth";
import { convexSiteUrlForE2E } from "./e2e-auth-config";

export {
  convexSiteUrlForE2E,
  getTasksE2EConfigIssues,
  isPlaywrightUiOnly,
  isTasksE2EConfigured,
  tasksE2EEnvMessage,
  verifyConvexDeploymentForTasksE2E,
} from "./e2e-auth-config";

type ProvisionOptions = {
  convexUrl: string;
  /** Local app origin; the provisioning route only accepts local origins. */
  origin: string;
  email: string;
  password: string;
  provisionSecret: string;
};

async function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
): Promise<Response> {
  return await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

/**
 * Makes sure the E2E account exists, is verified, and accepts the password.
 *
 * Tries sign-up (harmless when the account exists), marks the email verified
 * through the dev-only `/auth/e2e/provision` route, and probes sign-in. When
 * the stored password differs, resets the account and signs up again.
 *
 * @param options - Convex URL, local origin, credentials and provisioning secret
 * @throws Error with the server's answer when the account cannot sign in
 */
export async function provisionE2EUser(
  options: ProvisionOptions,
): Promise<void> {
  const { email, password } = options;
  if (!isE2eProvisionerEmail(email)) {
    throw new Error("E2E_USER_EMAIL must be an e2e.test@… address");
  }
  const base = convexSiteUrlForE2E(options.convexUrl);
  const headers = {
    "Content-Type": "application/json",
    Origin: options.origin.replace(/\/$/, ""),
    [E2E_PROVISION_SECRET_HEADER]: options.provisionSecret,
  };
  const provision = async (body: Record<string, unknown>) => {
    const response = await postJson(`${base}/auth/e2e/provision`, headers, {
      email,
      ...body,
    });
    if (!response.ok) {
      throw new Error(
        `E2E provisioning failed (${response.status}): ${(await response.text()).slice(0, 200)}. Check E2E_AUTH_PROVISION_SECRET matches Convex, SITE_URL is http://localhost:3000 and E2E_AUTH_PROVISION_ENABLED=true on the dev deployment.`,
      );
    }
  };
  const signUp = () =>
    postJson(`${base}/api/auth/sign-up/email`, headers, {
      email,
      password,
      name: "E2E User",
    });
  const signIn = () =>
    postJson(`${base}/api/auth/sign-in/email`, headers, { email, password });

  await signUp();
  await provision({ markVerified: true });
  let probe = await signIn();
  if (probe.ok) return;

  // The account exists with another password: start over.
  await provision({});
  const created = await signUp();
  if (!created.ok) {
    throw new Error(
      `E2E sign-up failed (${created.status}): ${(await created.text()).slice(0, 200)}`,
    );
  }
  await provision({ markVerified: true });
  probe = await signIn();
  if (!probe.ok) {
    throw new Error(
      `E2E sign-in failed (${probe.status}): ${(await probe.text()).slice(0, 200)}`,
    );
  }
}

/**
 * Signs in through the sign-in dialog, the way a user does.
 *
 * @param page - Playwright page
 * @param email - Account email
 * @param password - Account password
 */
export async function signInThroughDialog(
  page: Page,
  email: string,
  password: string,
): Promise<void> {
  await page.goto("/login?redirect=/tasks");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await dialog.getByLabel("Email").fill(email);
  await dialog.getByLabel("Password").fill(password);
  await dialog.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(dialog).toBeHidden({ timeout: 15_000 });
  await expect(page).toHaveURL("/tasks");
  await expect(page.getByRole("button", { name: "Account menu" })).toBeVisible({
    timeout: 15_000,
  });
}
