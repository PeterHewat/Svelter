/* eslint-disable no-console -- CLI wizard */
import { randomBytes } from "node:crypto";

import { webDevOrigin } from "../../packages/config/dev-ports";
import {
  defaultE2eEmail,
  E2E_MIN_PASSWORD_LENGTH,
  isE2eProvisionerEmail,
  isPlaceholderE2eEmail,
} from "../../packages/config/e2e-auth";
import { isPlaceholderEnvValue } from "../../packages/config/env-placeholders";
import { getConvexEnvVar, setConvexEnvVar } from "./convex-env";
import { readEnvFile, upsertEnvKeys } from "./env-file";
import { printManualAction } from "./manual-action";
import { GOOGLE_CLOUD_CREDENTIALS, RESEND_API_KEYS } from "./platform-urls";
import { promptLine, promptSecret } from "./prompt";
import { convexSiteUrlFromCloudUrl } from "./sync-anon-auth";

/** Web app env file setup reads and writes. */
export const WEB_ENV_FILE = "apps/web/.env.local";

/**
 * Generates a random secret (base64url, 32 bytes by default).
 *
 * @param bytes - Entropy in bytes
 * @returns URL-safe random string
 */
export function generateSecret(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/**
 * Google OAuth redirect URI for a Convex deployment's Better Auth routes.
 *
 * @param convexCloudUrl - `PUBLIC_CONVEX_URL` of the deployment
 * @example googleRedirectUri("https://x.convex.cloud") // "https://x.convex.site/api/auth/callback/google"
 */
export function googleRedirectUri(convexCloudUrl: string): string {
  return `${convexSiteUrlFromCloudUrl(convexCloudUrl)}/api/auth/callback/google`;
}

/**
 * Default `EMAIL_FROM` for auth emails.
 *
 * @param productName - Product display name
 * @param apexDomain - Apex domain, when configured
 * @returns `"Product <noreply@apex>"`, or an empty string without an apex
 */
export function defaultEmailFrom(
  productName: string,
  apexDomain?: string | null,
): string {
  const apex = apexDomain?.trim();
  return apex ? `${productName} <noreply@${apex}>` : "";
}

type Stack = "development" | "production";

export type BetterAuthEnvOptions = {
  stack: Stack;
  /** `.convex.cloud` URL of the target deployment. */
  convexUrl: string;
  /** Product app origin (`SITE_URL`). */
  siteUrl: string;
  productName: string;
  apexDomain?: string | null;
  /** Web Pages project, so the dev deployment trusts the staging origin. */
  pagesWebProject?: string | null;
  /** When false, never prompt (CI, `--sync-secrets`). */
  interactive: boolean;
};

export type BetterAuthEnvResult = {
  /** Whether any Convex variable changed (the caller pushes functions again). */
  changed: boolean;
  /** Google OAuth client id now on the deployment, or null. */
  googleClientId: string | null;
  /** Required values still missing (production blocks on these). */
  missing: string[];
};

/**
 * Sets the Better Auth variables on one Convex deployment.
 *
 * Generates `BETTER_AUTH_SECRET` once, keeps `SITE_URL` in sync, and asks for
 * Resend and Google OAuth credentials when they are missing (both optional on
 * the development stack). Development credentials can also come from
 * `apps/web/.env.local` (`RESEND_API_KEY`, `EMAIL_FROM`,
 * `GOOGLE_OAUTH_DEVELOPMENT_CLIENT_ID` / `_SECRET`); production Google
 * credentials from `GOOGLE_OAUTH_PRODUCTION_CLIENT_ID` / `_SECRET`.
 *
 * @param root - Repository root
 * @param options - Target stack, deployment and prompts
 * @returns What changed and what is still missing
 */
export async function syncBetterAuthEnv(
  root: string,
  options: BetterAuthEnvOptions,
): Promise<BetterAuthEnvResult> {
  const prod = options.stack === "production";
  const webEnv = readEnvFile(root, WEB_ENV_FILE);
  const missing: string[] = [];
  let changed = false;

  const ensure = async (name: string, value: string): Promise<boolean> => {
    const current = (await getConvexEnvVar(root, name, prod))?.trim() ?? "";
    if (current === value) return true;
    const result = await setConvexEnvVar(root, name, value, prod);
    if (result.ok) changed = true;
    return result.ok;
  };
  const read = async (name: string) =>
    (await getConvexEnvVar(root, name, prod))?.trim() ?? "";

  if (!(await ensure("SITE_URL", options.siteUrl))) missing.push("SITE_URL");

  if (!(await read("BETTER_AUTH_SECRET"))) {
    if (!(await ensure("BETTER_AUTH_SECRET", generateSecret()))) {
      missing.push("BETTER_AUTH_SECRET");
    }
  } else {
    console.log(`✓ BETTER_AUTH_SECRET already set (${options.stack})`);
  }

  if (!prod && options.pagesWebProject?.trim()) {
    await ensure("PAGES_WEB_PROJECT", options.pagesWebProject.trim());
  }

  // Email: verification and password-reset codes.
  let resendKey = await read("RESEND_API_KEY");
  if (!resendKey) {
    resendKey = prod ? "" : (webEnv.RESEND_API_KEY?.trim() ?? "");
    if (!resendKey && options.interactive) {
      printManualAction(`Resend API key (${options.stack})`, [
        `Create a key at ${RESEND_API_KEYS} (verify your sending domain first)`,
        prod
          ? "Production needs it: sign-up and password reset send emailed codes"
          : "Optional for development: without it, codes are not sent and only the E2E account can sign up",
      ]);
      resendKey = await promptSecret(`RESEND_API_KEY (${options.stack})`, {
        required: prod,
      });
    }
    if (resendKey && !(await ensure("RESEND_API_KEY", resendKey))) {
      resendKey = "";
    }
  }
  if (!resendKey && prod) missing.push("RESEND_API_KEY");

  if (resendKey && !(await read("EMAIL_FROM"))) {
    let from = webEnv.EMAIL_FROM?.trim() ?? "";
    const fallback = defaultEmailFrom(options.productName, options.apexDomain);
    if (!from && options.interactive) {
      from = await promptLine(
        "EMAIL_FROM (a verified Resend sender, e.g. Acme <noreply@acme.com>)",
        { defaultValue: fallback || undefined, required: true },
      );
    }
    from ||= fallback;
    if (!from || !(await ensure("EMAIL_FROM", from)))
      missing.push("EMAIL_FROM");
  }

  // Google sign-in (optional on both stacks).
  let googleClientId = await read("GOOGLE_CLIENT_ID");
  if (!googleClientId) {
    const prefix = prod
      ? "GOOGLE_OAUTH_PRODUCTION"
      : "GOOGLE_OAUTH_DEVELOPMENT";
    let clientId = webEnv[`${prefix}_CLIENT_ID`]?.trim() ?? "";
    let clientSecret = webEnv[`${prefix}_CLIENT_SECRET`]?.trim() ?? "";
    if ((!clientId || !clientSecret) && options.interactive) {
      printManualAction(`Google sign-in (${options.stack}, optional)`, [
        `Create an OAuth client (Web application) at ${GOOGLE_CLOUD_CREDENTIALS}`,
        `Authorized JavaScript origin: ${options.siteUrl}`,
        `Authorized redirect URI: ${googleRedirectUri(options.convexUrl)}`,
        "Press Enter to skip; email and password sign-in still work",
      ]);
      clientId = await promptLine(`Google client ID (${options.stack})`);
      if (clientId) {
        clientSecret = await promptSecret(
          `Google client secret (${options.stack})`,
          { required: true },
        );
      }
    }
    if (
      clientId &&
      clientSecret &&
      (await ensure("GOOGLE_CLIENT_ID", clientId)) &&
      (await ensure("GOOGLE_CLIENT_SECRET", clientSecret))
    ) {
      googleClientId = clientId;
    }
  }

  return { changed, googleClientId: googleClientId || null, missing };
}

/**
 * Prepares the Playwright E2E account on the dev deployment: enables the
 * dev-only provisioning route with a shared secret, and writes the account's
 * email, password and the secret to `apps/web/.env.local`.
 *
 * @param root - Repository root
 * @param apexDomain - Apex domain for the default `e2e.test@…` address
 * @returns Whether a Convex variable changed
 */
export async function syncE2EAuthEnv(
  root: string,
  apexDomain?: string | null,
): Promise<boolean> {
  const webEnv = readEnvFile(root, WEB_ENV_FILE);
  const updates: Record<string, string> = {};
  let changed = false;

  const email = webEnv.E2E_USER_EMAIL?.trim();
  // The provisioning route only accepts `e2e.test@…` (Clerk-era addresses differ).
  if (!email || isPlaceholderE2eEmail(email) || !isE2eProvisionerEmail(email)) {
    updates.E2E_USER_EMAIL = defaultE2eEmail(apexDomain);
  }
  const password = webEnv.E2E_USER_PASSWORD?.trim() ?? "";
  if (password.length < E2E_MIN_PASSWORD_LENGTH) {
    updates.E2E_USER_PASSWORD = generateSecret(18);
  }

  const convexSecret =
    (await getConvexEnvVar(root, "E2E_AUTH_PROVISION_SECRET"))?.trim() ?? "";
  const localSecret = webEnv.E2E_AUTH_PROVISION_SECRET?.trim() ?? "";
  let secret = convexSecret || localSecret;
  if (!secret || isPlaceholderEnvValue(secret)) secret = generateSecret();
  if (secret !== convexSecret) {
    changed =
      (await setConvexEnvVar(root, "E2E_AUTH_PROVISION_SECRET", secret)).ok ||
      changed;
  }
  if (secret !== localSecret) updates.E2E_AUTH_PROVISION_SECRET = secret;

  const enabled = (
    (await getConvexEnvVar(root, "E2E_AUTH_PROVISION_ENABLED")) ?? ""
  ).trim();
  if (enabled !== "true") {
    changed =
      (await setConvexEnvVar(root, "E2E_AUTH_PROVISION_ENABLED", "true")).ok ||
      changed;
  }

  if (Object.keys(updates).length > 0) {
    upsertEnvKeys(root, WEB_ENV_FILE, updates);
    console.log(
      `✓ ${WEB_ENV_FILE}: ${Object.keys(updates).join(", ")} (Playwright E2E account)`,
    );
  } else {
    console.log("✓ Playwright E2E account already configured");
  }
  return changed;
}

/** Local dev origin the dev deployment uses as `SITE_URL`. */
export const DEV_SITE_URL = webDevOrigin;
