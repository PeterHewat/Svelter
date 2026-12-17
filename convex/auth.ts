import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { getAuthConfigProvider } from "@convex-dev/better-auth/auth-config";
import { convex, crossDomain } from "@convex-dev/better-auth/plugins";
import { betterAuth, type BetterAuthOptions } from "better-auth/minimal";
import { emailOTP, oneTap } from "better-auth/plugins";
import type { AuthConfig } from "convex/server";
import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import type { ActionCtx, MutationCtx } from "./_generated/server";
import { sendOtpEmail } from "./emails";
import { betterAuthRateLimit } from "./lib/better_auth_rate_limit";
import { consumeAuthEmailRecipientLimit } from "./lib/rate_limit";
import { resolveAuthSiteUrl, trustedAppOrigins } from "./lib/trusted_origins";

/**
 * Better Auth's own provider, for the `convex()` plugin. The deployment's full
 * provider list (with anonymous guests) is in `auth.config.ts`.
 */
const betterAuthConvexConfig = {
  providers: [getAuthConfigProvider()],
} satisfies AuthConfig;

/**
 * Better Auth component client: database adapter, HTTP routes and session helpers.
 */
export const authComponent = createClient<DataModel>(components.betterAuth);

type WritableCtx = ActionCtx | MutationCtx;

/**
 * Narrows Better Auth's generic context to one that can run mutations.
 *
 * Auth endpoints run in HTTP actions; schema tooling passes an empty object.
 *
 * @param ctx - Context given to {@link createAuthOptions}
 */
function writableCtx(ctx: GenericCtx<DataModel>): WritableCtx | null {
  return "runMutation" in ctx && typeof ctx.runMutation === "function"
    ? (ctx as WritableCtx)
    : null;
}

type BetterAuthUserFields = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

/**
 * Builds Better Auth options for Convex HTTP handlers and server helpers.
 *
 * Convex dashboard env: `SITE_URL`, `BETTER_AUTH_SECRET`, optional
 * `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY` / `EMAIL_FROM`.
 * `CONVEX_SITE_URL` is set by Convex.
 *
 * @param ctx - Convex generic context (query, mutation, action or HTTP action)
 * @returns Better Auth options
 */
export function createAuthOptions(
  ctx: GenericCtx<DataModel>,
): BetterAuthOptions {
  const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const google =
    googleClientId && googleClientSecret
      ? { clientId: googleClientId, clientSecret: googleClientSecret }
      : null;

  return {
    baseURL: process.env.CONVEX_SITE_URL,
    trustedOrigins: trustedAppOrigins(),
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },
    emailVerification: {
      // Entering the emailed code finishes sign-up and signs the user in.
      autoSignInAfterVerification: true,
    },
    rateLimit: betterAuthRateLimit,
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
    account: {
      accountLinking: {
        // Google sign-in with an address that already has a password account
        // joins that account. Linking relies on the provider's own
        // `emailVerified`, and the local address must be verified too, so
        // signing up with someone else's address first cannot capture their
        // account when they arrive through Google.
        enabled: true,
        trustedProviders: [],
        requireLocalEmailVerified: true,
      },
    },
    user: {
      deleteUser: {
        enabled: true,
        afterDelete: async (user) => {
          const writable = writableCtx(ctx);
          if (!writable) return;
          await writable.runMutation(internal.users.deleteAccountData, {
            tokenIdentifier: user.id,
          });
        },
      },
    },
    databaseHooks: {
      user: {
        update: {
          after: async (user) => {
            const writable = writableCtx(ctx);
            if (!writable) return;
            const row = user as BetterAuthUserFields;
            await writable.runMutation(internal.users.syncProfileFromAuth, {
              tokenIdentifier: row.id,
              name: row.name ?? undefined,
              email: row.email ?? undefined,
              image: row.image ?? undefined,
            });
          },
        },
      },
    },
    socialProviders: google ? { google } : {},
    plugins: [
      crossDomain({ siteUrl: resolveAuthSiteUrl() }),
      convex({
        authConfig: betterAuthConvexConfig,
        jwt: {
          // Profile claims `profileFromIdentity` reads; `picture` becomes
          // `pictureUrl` on the Convex identity.
          definePayload: ({ user }) => ({
            name: user.name,
            email: user.email,
            emailVerified: user.emailVerified,
            ...(user.image ? { picture: user.image } : {}),
          }),
        },
      }),
      ...(google ? [oneTap({ clientId: google.clientId })] : []),
      emailOTP({
        sendVerificationOnSignUp: true,
        allowedAttempts: 5,
        async sendVerificationOTP({ email, otp, type }) {
          const writable = writableCtx(ctx);
          if (!writable) {
            throw new Error("Auth email needs a Convex function context");
          }
          await consumeAuthEmailRecipientLimit(writable, email);
          await sendOtpEmail(
            email,
            otp,
            type === "change-email" ? "email-verification" : type,
          );
        },
      }),
    ],
  } satisfies BetterAuthOptions;
}

/**
 * Builds the Better Auth instance for Convex HTTP handlers and server helpers.
 *
 * @param ctx - Convex generic context
 * @returns Configured Better Auth server
 * @example authComponent.registerRoutes(http, createAuth, { cors: true });
 */
export function createAuth(
  ctx: GenericCtx<DataModel>,
): ReturnType<typeof betterAuth> {
  return betterAuth(createAuthOptions(ctx));
}
