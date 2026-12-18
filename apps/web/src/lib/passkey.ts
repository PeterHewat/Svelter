/**
 * Whether a WebAuthn relying-party ID covers a page hostname. Browsers only
 * run a passkey ceremony when the `rpID` is the page's host or a parent
 * domain of it. Staging shares the dev deployment, whose `rpID` is
 * `localhost`, so passkeys cannot work there.
 *
 * @param rpId - Relying-party ID from the server's passkey options
 * @param hostname - The page's `location.hostname`
 * @returns `true` when a ceremony for `rpId` may run on `hostname`
 *
 * @example
 * passkeyRpIdCoversHost("example.com", "app.example.com"); // true
 * passkeyRpIdCoversHost("localhost", "staging.example-web.pages.dev"); // false
 */
export function passkeyRpIdCoversHost(rpId: string, hostname: string): boolean {
  const rp = rpId.trim().toLowerCase();
  const host = hostname.trim().toLowerCase();
  if (!rp || !host) return false;
  return host === rp || host.endsWith(`.${rp}`);
}

/** Codes Better Auth or SimpleWebAuthn return when the person cancels. */
const CANCELLED_CODES = new Set(["AUTH_CANCELLED", "ERROR_CEREMONY_ABORTED"]);

/**
 * Whether a passkey error means the person dismissed the system sheet, which
 * the UI should not report as a failure.
 *
 * @param code - Error code from the passkey call
 * @returns `true` for a cancelled or replaced ceremony
 *
 * @example isPasskeyCeremonyCancelled("ERROR_CEREMONY_ABORTED"); // true
 */
export function isPasskeyCeremonyCancelled(
  code: string | null | undefined,
): boolean {
  return CANCELLED_CODES.has(code?.trim() ?? "");
}
