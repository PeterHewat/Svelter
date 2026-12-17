import { asBoolean, asString, loadEnv } from "@repo/utils/env";

const webEnvSchema = {
  convexUrl: { key: "PUBLIC_CONVEX_URL", parse: asString },
} as const;

/**
 * Reads SvelteKit public env vars. Does not throw — safe before Convex is linked.
 */
export function loadWebEnv() {
  return loadEnv(
    {
      convexUrl: { ...webEnvSchema.convexUrl, optional: true },
      /** Google OAuth client id; enables Google One Tap when set. */
      googleClientId: {
        key: "PUBLIC_GOOGLE_CLIENT_ID",
        parse: asString,
        optional: true,
      },
      /** Send scrubbed browser errors to Convex `clientErrors`; off when unset. */
      clientErrorReporting: {
        key: "PUBLIC_CLIENT_ERROR_REPORTING",
        parse: asBoolean,
        optional: true,
      },
      /** Cloudflare Web Analytics site token; analytics stay off when unset. */
      cfAnalyticsToken: {
        key: "PUBLIC_CF_ANALYTICS_TOKEN",
        parse: asString,
        optional: true,
      },
    },
    {
      PUBLIC_CONVEX_URL: import.meta.env.PUBLIC_CONVEX_URL,
      PUBLIC_GOOGLE_CLIENT_ID: import.meta.env.PUBLIC_GOOGLE_CLIENT_ID,
      PUBLIC_CLIENT_ERROR_REPORTING: import.meta.env
        .PUBLIC_CLIENT_ERROR_REPORTING,
      PUBLIC_CF_ANALYTICS_TOKEN: import.meta.env.PUBLIC_CF_ANALYTICS_TOKEN,
    },
  );
}

/**
 * Validates required web env when enabling Convex and Better Auth.
 *
 * @throws Error when required vars are missing or empty
 */
export function requireWebEnv() {
  return loadEnv(webEnvSchema, {
    PUBLIC_CONVEX_URL: import.meta.env.PUBLIC_CONVEX_URL,
  });
}
