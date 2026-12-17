/** Content-Security-Policy for the product web SPA. */

import { cloudflareAnalyticsCspSources } from "./web-analytics";

/** Google Identity Services (One Tap). */
const GOOGLE_IDENTITY_SCRIPT_SRC = "https://accounts.google.com/gsi/client";
const GOOGLE_IDENTITY_PARENT_SRC = "https://accounts.google.com/gsi/";
const GOOGLE_IDENTITY_STYLE_SRC = "https://accounts.google.com/gsi/style";

/** Convex queries, WebSocket sync, and HTTP actions (Better Auth, guests). */
const CONVEX_CONNECT_SRC = [
  "https://*.convex.cloud",
  "wss://*.convex.cloud",
  "https://*.convex.site",
] as const;

/**
 * Builds the web SPA Content-Security-Policy. Inline scripts run only by hash
 * (SvelteKit's boot script); there is no `'unsafe-inline'` for scripts.
 *
 * @param options.scriptHashes - Inline script SHA-256 sources from the build output
 * @param options.analyticsToken - `PUBLIC_CF_ANALYTICS_TOKEN`; allows the Web Analytics beacon when valid
 * @returns Header value
 * @example buildWebContentSecurityPolicy({ scriptHashes: ["'sha256-…'"] });
 */
export function buildWebContentSecurityPolicy(options?: {
  scriptHashes?: readonly string[];
  analyticsToken?: string | null;
}): string {
  const analytics = cloudflareAnalyticsCspSources(options?.analyticsToken);
  const scriptSrc = [
    "'self'",
    ...(options?.scriptHashes ?? []),
    GOOGLE_IDENTITY_SCRIPT_SRC,
    ...analytics.script,
  ];
  const connectSrc = [
    "'self'",
    ...CONVEX_CONNECT_SRC,
    GOOGLE_IDENTITY_PARENT_SRC,
    ...analytics.connect,
  ];
  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(" ")}`,
    "script-src-attr 'none'",
    `style-src 'self' 'unsafe-inline' ${GOOGLE_IDENTITY_STYLE_SRC}`,
    // Profile pictures come from the OAuth provider (e.g. googleusercontent.com).
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    `connect-src ${connectSrc.join(" ")}`,
    `frame-src 'self' ${GOOGLE_IDENTITY_PARENT_SRC}`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}
