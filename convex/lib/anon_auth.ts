import type { UserIdentity } from "convex/server";

import { anonAuthIssuer } from "./anon_issuer";
import { ANON_USER_ID_PREFIX } from "./constants";
import { requireEnv } from "./env";

/**
 * Issuer URL for anonymous JWTs (`{CONVEX_SITE_URL}/anonymous`).
 *
 * @throws Error outside a Convex deployment
 */
export function getAnonAuthIssuer(): string {
  const issuer = anonAuthIssuer();
  if (!issuer) {
    throw new Error("CONVEX_SITE_URL is not set");
  }
  return issuer;
}

/**
 * PEM-encoded RS256 private key for signing anonymous JWTs.
 */
export function getAnonPrivateKeyPem(): string {
  return requireEnv("ANON_AUTH_PRIVATE_KEY");
}

/**
 * Base64 data URI JWKS document for `auth.config.ts` customJwt provider.
 */
export function getAnonJwksDataUri(): string {
  return requireEnv("ANON_AUTH_JWKS");
}

/**
 * @param subject - JWT subject / owner id
 * @returns True when the id belongs to an anonymous guest user
 */
export function isAnonymousSubject(subject: string): boolean {
  return subject.startsWith(ANON_USER_ID_PREFIX);
}

/**
 * @param identity - Validated Convex user identity
 * @returns True when the caller is an anonymous guest (not Better Auth)
 */
export function isAnonymousIdentity(identity: UserIdentity): boolean {
  const anonIssuer = anonAuthIssuer();
  if (anonIssuer && identity.issuer === anonIssuer) {
    return true;
  }
  return isAnonymousSubject(identity.subject);
}
