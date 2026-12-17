/** Local Vite origins (dev server and `vite preview`) — sync with `@repo/config/dev-ports`. */
const LOCAL_DEV_ORIGINS = [
  "http://localhost:3000",
  "http://localhost:4000",
] as const;

/** Cloudflare Pages branch label for staging deploys — sync with `@repo/config/hostnames`. */
const PAGES_STAGING_BRANCH = "staging";

/**
 * Placeholder origin when Convex is deployed but `SITE_URL` is missing.
 *
 * Must not be localhost, and must not throw: Better Auth reads it when the
 * module loads, so throwing would block `convex dev` and deploys. Cookies and
 * CORS match no real app until `SITE_URL` is set.
 */
export const AUTH_SITE_URL_UNCONFIGURED =
  "https://site-url-not-configured.invalid";

function isConvexDeployment(): boolean {
  return Boolean(process.env.CONVEX_SITE_URL?.trim());
}

function configuredSiteUrl(): string {
  return process.env.SITE_URL?.trim().replace(/\/$/, "") ?? "";
}

/**
 * @param origin - Origin without a trailing slash
 * @returns True for the local Vite dev and preview origins
 */
export function isLocalDevOrigin(origin: string): boolean {
  return (LOCAL_DEV_ORIGINS as readonly string[]).includes(origin);
}

/**
 * Whether `SITE_URL` is a local Vite origin (the dev deployment).
 *
 * An unset `SITE_URL` is not local.
 */
export function isLocalSiteUrl(): boolean {
  return isLocalDevOrigin(configuredSiteUrl());
}

/**
 * Staging web origin from `PAGES_WEB_PROJECT` (e.g. `my-app-web`).
 *
 * @returns `https://staging.{project}.pages.dev`, or null when the variable is unset
 */
export function stagingWebOriginFromEnv(): string | null {
  const project = process.env.PAGES_WEB_PROJECT?.trim();
  if (!project) {
    return null;
  }
  return `https://${PAGES_STAGING_BRANCH}.${project}.pages.dev`;
}

/**
 * Product app origins Better Auth trusts for CORS and cross-domain cookies.
 *
 * Uses `SITE_URL`. Local Vite origins and the staging Pages origin are added
 * only when `SITE_URL` is itself local (the dev deployment, which staging
 * shares) — never next to a production `SITE_URL`.
 *
 * @example trustedAppOrigins() // ["https://example.com"]
 */
export function trustedAppOrigins(): string[] {
  const configured = configuredSiteUrl();
  if (!configured) {
    return isConvexDeployment() ? [] : [...LOCAL_DEV_ORIGINS];
  }

  const origins = new Set<string>([configured]);
  if (isLocalDevOrigin(configured)) {
    for (const local of LOCAL_DEV_ORIGINS) {
      origins.add(local);
    }
    const staging = stagingWebOriginFromEnv();
    if (staging) {
      origins.add(staging);
    }
  }
  return [...origins];
}

/**
 * @param origin - `Origin` request header value
 * @returns True when the origin is one of {@link trustedAppOrigins}
 */
export function isTrustedAppOrigin(origin: string | null): boolean {
  if (!origin) {
    return false;
  }
  return trustedAppOrigins().includes(origin.replace(/\/$/, ""));
}

/**
 * Product app origin for Better Auth (`crossDomain` redirects).
 *
 * Uses `SITE_URL`. Falls back to local Vite only outside a Convex deployment
 * (tests, schema generation) — never localhost on a live `.convex.site` host.
 *
 * @returns Origin without a trailing slash
 */
export function resolveAuthSiteUrl(): string {
  const configured = configuredSiteUrl();
  if (configured) {
    return configured;
  }
  return isConvexDeployment()
    ? AUTH_SITE_URL_UNCONFIGURED
    : LOCAL_DEV_ORIGINS[0];
}

/**
 * CORS headers for JSON responses on custom HTTP routes (never `*`).
 *
 * @param origin - `Origin` request header value
 * @param allowHeaders - Request headers the route accepts
 */
export function corsHeadersForTrustedOrigin(
  origin: string | null,
  allowHeaders = "Content-Type",
): Record<string, string> {
  const normalized = origin?.replace(/\/$/, "") ?? null;
  if (!normalized || !isTrustedAppOrigin(normalized)) {
    return { "Content-Type": "application/json" };
  }
  return {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": normalized,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": allowHeaders,
    Vary: "Origin",
  };
}
