import { isLocalDevOrigin, isLocalSiteUrl } from "./trusted_origins";

/** Header Playwright must send to `/auth/e2e/provision`; Origin alone is spoofable. */
export const E2E_PROVISION_SECRET_HEADER = "X-E2E-Provision-Secret";

/**
 * Whether an address is the Playwright E2E account (`e2e.test@…`).
 *
 * @param email - Email address
 * @example isE2eProvisionerEmail("e2e.test@example.com") // true
 */
export function isE2eProvisionerEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || /your-/i.test(trimmed)) {
    return false;
  }
  return /^e2e\.test@/i.test(trimmed);
}

/**
 * Whether this deployment serves the E2E provisioning route.
 *
 * Only the dev deployment (local `SITE_URL`) with
 * `E2E_AUTH_PROVISION_ENABLED=true`. Never staging or production URLs, even
 * if the flag is set.
 */
export function isE2eBetterAuthProvisionAllowed(): boolean {
  if (!isLocalSiteUrl()) {
    return false;
  }
  return (
    process.env.E2E_AUTH_PROVISION_ENABLED?.trim().toLowerCase() === "true"
  );
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Compares the request secret with `E2E_AUTH_PROVISION_SECRET` in constant time.
 *
 * @param provided - Header value from the caller
 * @returns False when either side is empty or they differ
 */
export async function e2eProvisionSecretMatches(
  provided: string | null,
): Promise<boolean> {
  const expected = process.env.E2E_AUTH_PROVISION_SECRET?.trim() ?? "";
  if (!expected || !provided?.trim()) {
    return false;
  }
  const [left, right] = await Promise.all([
    sha256Hex(expected),
    sha256Hex(provided.trim()),
  ]);
  let mismatch = 0;
  for (let i = 0; i < left.length; i++) {
    mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * @param origin - `Origin` header value
 * @returns True only for local dev origins (Playwright runs against local Vite)
 */
export function isTrustedE2eProvisionOrigin(origin: string | null): boolean {
  return origin ? isLocalDevOrigin(origin.replace(/\/$/, "")) : false;
}
