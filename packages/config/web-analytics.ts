/**
 * Cloudflare Web Analytics: cookieless page views, no user ids
 * (docs/development.md). Off unless
 * a build sets `PUBLIC_CF_ANALYTICS_TOKEN`.
 */

/** Beacon script, allowed in `script-src` only when a token is set. */
export const CF_ANALYTICS_SCRIPT_URL =
  "https://static.cloudflareinsights.com/beacon.min.js";

/** `script-src` source for the beacon. */
export const CF_ANALYTICS_SCRIPT_SRC = "https://static.cloudflareinsights.com";

/** `connect-src` source the beacon reports to. */
export const CF_ANALYTICS_CONNECT_SRC = "https://cloudflareinsights.com";

/** A Web Analytics site token: 32 hex characters. */
const TOKEN = /^[0-9a-f]{32}$/i;

/**
 * The token when it is well-formed, else `null` (analytics off).
 *
 * @param token - `PUBLIC_CF_ANALYTICS_TOKEN` value
 * @returns Trimmed token, or `null`
 */
export function cloudflareAnalyticsToken(
  token: string | null | undefined,
): string | null {
  const trimmed = token?.trim() ?? "";
  return TOKEN.test(trimmed) ? trimmed : null;
}

/**
 * `data-cf-beacon` attribute value. `spa: false` reports the loaded page only,
 * so client-side navigation (and ids in later paths) is never sent.
 *
 * @param token - Valid site token
 * @returns JSON for the attribute
 */
export function cloudflareBeaconConfig(token: string): string {
  return JSON.stringify({ token, spa: false });
}

/**
 * CSP sources the beacon needs: none unless the token is valid.
 *
 * @param token - `PUBLIC_CF_ANALYTICS_TOKEN` value
 * @returns `script-src` and `connect-src` additions
 * @example
 * cloudflareAnalyticsCspSources(undefined); // { script: [], connect: [] }
 */
export function cloudflareAnalyticsCspSources(
  token: string | null | undefined,
): { script: string[]; connect: string[] } {
  return cloudflareAnalyticsToken(token)
    ? { script: [CF_ANALYTICS_SCRIPT_SRC], connect: [CF_ANALYTICS_CONNECT_SRC] }
    : { script: [], connect: [] };
}
