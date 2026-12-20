import { getAuthConfigProvider } from "@convex-dev/better-auth/auth-config";
import type { AuthConfig } from "convex/server";

import { anonAuthIssuer } from "./lib/anon_issuer";

/**
 * Better Auth JWTs for accounts, plus anonymous guest JWTs.
 *
 * Convex dashboard env:
 * - `SITE_URL`, `BETTER_AUTH_SECRET` — Better Auth (see `auth.ts`)
 * - `ANON_AUTH_JWKS` — base64 data URI JWKS for the anonymous key pair
 * - `ANON_AUTH_PRIVATE_KEY` — PEM private key (HTTP action signing only)
 *
 * Both issuers live on the deployment's `.convex.site` origin; guests use the
 * `/anonymous` path so the two providers never share an issuer.
 *
 * @see https://labs.convex.dev/better-auth
 * @see https://docs.convex.dev/auth/advanced/custom-jwt
 */
const anonIssuer = anonAuthIssuer();

export default {
  providers: [
    getAuthConfigProvider(),
    ...(anonIssuer && process.env.ANON_AUTH_JWKS
      ? [
          {
            type: "customJwt" as const,
            applicationID: "convex",
            issuer: anonIssuer,
            jwks: process.env.ANON_AUTH_JWKS,
            algorithm: "RS256" as const,
          },
        ]
      : []),
  ],
} satisfies AuthConfig;
