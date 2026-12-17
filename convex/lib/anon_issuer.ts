/** Path appended to the `.convex.site` origin to form the guest JWT issuer. */
export const ANON_ISSUER_PATH = "/anonymous";

/**
 * Issuer of anonymous guest JWTs: `{CONVEX_SITE_URL}/anonymous`.
 *
 * Distinct from Better Auth's issuer (the bare `.convex.site` origin), so
 * Convex matches each token to exactly one provider.
 *
 * @returns Issuer URL, or null outside a Convex deployment
 * @example anonAuthIssuer() // "https://happy-otter-123.convex.site/anonymous"
 */
export function anonAuthIssuer(): string | null {
  const site = process.env.CONVEX_SITE_URL?.trim().replace(/\/$/, "");
  return site ? `${site}${ANON_ISSUER_PATH}` : null;
}
