import { parseDotenvAssignmentValue } from "./env-placeholders";
import { hasApexDomain, normalizeApexDomainInput } from "./validate-domain";

/** Fallback E2E address when no apex domain is configured yet. */
export const E2E_EMAIL_WITHOUT_APEX = "e2e.test@example.com";

const E2E_EMAIL_TEMPLATE_PATTERN = /your-/i;

/**
 * Default Playwright E2E user email derived from the product apex domain.
 *
 * @param apexDomain - Apex domain (e.g. `foobar.com`), if configured
 * @returns Address like `e2e.test@foobar.com`, or a generic fallback when no apex
 */
export function defaultE2eEmail(apexDomain?: string | null): string {
  if (!hasApexDomain(apexDomain)) {
    return E2E_EMAIL_WITHOUT_APEX;
  }
  const apex = normalizeApexDomainInput(apexDomain!);
  return `e2e.test@${apex}`;
}

/**
 * Returns true when an E2E user email is unset or still a template placeholder.
 * Unlike {@link isPlaceholderEnvValue}, accepts {@link E2E_EMAIL_WITHOUT_APEX}
 * after setup provisions that user.
 *
 * @param value - Raw env value (may include quotes)
 */
export function isPlaceholderE2eEmail(value: string | undefined): boolean {
  if (value === undefined) {
    return true;
  }
  const trimmed = parseDotenvAssignmentValue(value);
  if (!trimmed) {
    return true;
  }
  if (trimmed === E2E_EMAIL_WITHOUT_APEX) {
    return false;
  }
  return E2E_EMAIL_TEMPLATE_PATTERN.test(trimmed);
}

/** Header the E2E provisioning route requires — sync with `convex/lib/e2e_better_auth.ts`. */
export const E2E_PROVISION_SECRET_HEADER = "X-E2E-Provision-Secret";

/** Shortest password Better Auth accepts — sync with `convex/auth.ts`. */
export const E2E_MIN_PASSWORD_LENGTH = 8;

/**
 * Whether an address is the Playwright E2E account the dev deployment may
 * reset (`e2e.test@…`, not a template placeholder).
 *
 * @param email - Email address
 * @example isE2eProvisionerEmail("e2e.test@example.com") // true
 */
export function isE2eProvisionerEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || E2E_EMAIL_TEMPLATE_PATTERN.test(trimmed)) {
    return false;
  }
  return /^e2e\.test@/i.test(trimmed);
}
