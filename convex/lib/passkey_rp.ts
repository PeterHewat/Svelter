/**
 * Derives the WebAuthn relying-party ID from the product `SITE_URL`.
 *
 * Passkeys bind to the web app's hostname (`example.com`, `localhost`), not to
 * the Convex `.convex.site` host that serves the auth routes.
 *
 * @param siteUrl - Product web app origin
 * @returns Hostname to use as the WebAuthn `rpID`
 * @throws When `siteUrl` is not a valid URL with a hostname
 *
 * @example
 * passkeyRpIdFromSiteUrl("https://example.com"); // "example.com"
 * passkeyRpIdFromSiteUrl("http://localhost:3000"); // "localhost"
 */
export function passkeyRpIdFromSiteUrl(siteUrl: string): string {
  let hostname = "";
  try {
    hostname = new URL(siteUrl.trim()).hostname;
  } catch {
    throw new Error("Passkey rpID requires a valid SITE_URL origin");
  }
  if (!hostname) {
    throw new Error("Passkey rpID requires a valid SITE_URL origin");
  }
  return hostname;
}

/**
 * Origins allowed to run passkey ceremonies: `SITE_URL` plus each trusted app
 * origin whose host is the `rpID` or a subdomain of it. Any `localhost` port
 * shares `localhost`; a staging `pages.dev` host does not share a `localhost`
 * or apex `rpID` and is left out.
 *
 * @param siteUrl - Product `SITE_URL`
 * @param origins - Candidate origins, normally `trustedAppOrigins()`
 * @returns Distinct origins without a trailing slash
 *
 * @example
 * passkeyOriginsSharingRpId("https://example.com", [
 *   "https://app.example.com",
 *   "https://staging.example-web.pages.dev",
 * ]); // ["https://example.com", "https://app.example.com"]
 */
export function passkeyOriginsSharingRpId(
  siteUrl: string,
  origins: readonly string[],
): string[] {
  const rpId = passkeyRpIdFromSiteUrl(siteUrl);
  const allowed = new Set<string>([siteUrl.trim().replace(/\/$/, "")]);
  for (const origin of origins) {
    const normalized = origin.trim().replace(/\/$/, "");
    if (!normalized) continue;
    try {
      const { hostname } = new URL(normalized);
      if (hostname === rpId || hostname.endsWith(`.${rpId}`)) {
        allowed.add(normalized);
      }
    } catch {
      // Not a URL: never allowed.
    }
  }
  return [...allowed];
}
