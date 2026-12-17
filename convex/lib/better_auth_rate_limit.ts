import type { BetterAuthOptions } from "better-auth/minimal";

/**
 * Better Auth HTTP rate limits, stored in the component `rateLimit` table.
 *
 * Convex HTTP actions share no memory, so Better Auth's default in-memory
 * store cannot enforce these caps.
 */
export const betterAuthRateLimit = {
  enabled: true,
  window: 60,
  max: 20,
  storage: "database",
  modelName: "rateLimit",
  customRules: {
    // Polled on every load, focus and Convex token refresh.
    "/get-session": false,
    "/convex/token": false,
    "/convex/jwks": false,
    "/convex/.well-known/openid-configuration": false,
    "/sign-in/email": { window: 60, max: 5 },
    "/sign-up/email": { window: 60, max: 5 },
    "/email-otp/send-verification-otp": { window: 60, max: 3 },
    "/email-otp/request-password-reset": { window: 60, max: 3 },
    "/email-otp/reset-password": { window: 60, max: 5 },
    "/email-otp/verify-email": { window: 60, max: 5 },
  },
} as const satisfies NonNullable<BetterAuthOptions["rateLimit"]>;
