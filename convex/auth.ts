import { passkey } from "@better-auth/passkey";
import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { getAuthConfigProvider } from "@convex-dev/better-auth/auth-config";
import { convex, crossDomain } from "@convex-dev/better-auth/plugins";
import { betterAuth, type BetterAuthOptions } from "better-auth/minimal";
import { emailOTP, oneTap } from "better-auth/plugins";
import type { AuthConfig } from "convex/server";

import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import type { ActionCtx, MutationCtx } from "./_generated/server";
import authSchema from "./betterAuth/schema";
import { parseEmailFromDisplayName, sendOtpEmail } from "./emails";
import { betterAuthRateLimit } from "./lib/better_auth_rate_limit";
import {
  passkeyOriginsSharingRpId,
  passkeyRpIdFromSiteUrl,
} from "./lib/passkey_rp";
import { consumeAuthEmailRecipientLimit } from "./lib/rate_limit";
import {
  resolveSecurityHistoryAuthMethod,
  resolveSecurityHistoryDeleteEvent,
} from "./lib/security_history";
import { resolveAuthSiteUrl, trustedAppOrigins } from "./lib/trusted_origins";

/**
 * Better Auth's own provider, for the `convex()` plugin. The deployment's full
 * provider list (with anonymous guests) is in `auth.config.ts`.
 */
const betterAuthConvexConfig = {
  providers: [getAuthConfigProvider()],
} satisfies AuthConfig;

/**
 * Better Auth component client: database adapter, HTTP routes and session
 * helpers. The component is installed locally (`convex/betterAuth/`) so its
 * schema can hold passkeys.
 */
export const authComponent = createClient<DataModel, typeof authSchema>(
  components.betterAuth,
  { local: { schema: authSchema } },
);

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

type SessionHookFields = {
  id?: string;
  userId?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
};

type SessionHookContext = { path?: string; request?: Request } | null;

/**
 * Records a security-history event for a session hook. A failure is swallowed:
 * the audit trail must never block signing in or out.
 *
 * @param ctx - Context given to {@link createAuthOptions}
 * @param session - Session row being created or deleted
 * @param context - Better Auth endpoint context, when the hook has one
 * @param event - Event type, and sign-in method when known
 */
async function recordSessionEvent(
  ctx: GenericCtx<DataModel>,
  session: SessionHookFields,
  context: SessionHookContext,
  event: {
    eventType:
      "sign_in" | "sign_out" | "session_revoke" | "session_revoke_others";
    authMethod?: ReturnType<typeof resolveSecurityHistoryAuthMethod>;
  },
): Promise<void> {
  const writable = writableCtx(ctx);
  const userId = session.userId?.trim();
  if (!writable || !userId) return;
  const headers = context?.request?.headers;
  try {
    await writable.runMutation(internal.securityHistory.recordEvent, {
      tokenIdentifier: userId,
      ...event,
      ipAddress:
        headers?.get("cf-connecting-ip")?.trim() ||
        session.ipAddress?.trim() ||
        undefined,
      userAgent:
        headers?.get("user-agent")?.trim() ||
        session.userAgent?.trim() ||
        undefined,
      sessionId: session.id,
    });
  } catch {
    // Audit only.
  }
}

/**
 * Rejects a passkey ceremony in which the authenticator did not verify the
 * person (Face ID, fingerprint or PIN). `userVerification: "required"` already
 * asks for it; this holds even if that option changes.
 *
 * @param userVerified - From the SimpleWebAuthn verification result
 * @throws When the authenticator reported no user verification
 */
function requireUserVerification(userVerified: boolean): void {
  if (!userVerified) {
    throw new Error(
      "Passkey rejected: the authenticator did not verify the user.",
    );
  }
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
  const siteUrl = resolveAuthSiteUrl();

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
      session: {
        create: {
          after: async (session, context) => {
            const hook = context as SessionHookContext;
            await recordSessionEvent(ctx, session, hook, {
              eventType: "sign_in",
              authMethod: resolveSecurityHistoryAuthMethod(hook?.path),
            });
          },
        },
        delete: {
          after: async (session, context) => {
            const hook = context as SessionHookContext;
            const eventType = resolveSecurityHistoryDeleteEvent(hook?.path);
            if (!eventType) return;
            await recordSessionEvent(ctx, session, hook, { eventType });
          },
        },
      },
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
      crossDomain({ siteUrl }),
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
      passkey({
        rpID: passkeyRpIdFromSiteUrl(siteUrl),
        rpName:
          parseEmailFromDisplayName(process.env.EMAIL_FROM ?? "") ??
          passkeyRpIdFromSiteUrl(siteUrl),
        origin: passkeyOriginsSharingRpId(siteUrl, trustedAppOrigins()),
        authenticatorSelection: {
          // Discoverable credentials: sign-in starts without an email address.
          residentKey: "required",
          userVerification: "required",
        },
        registration: {
          afterVerification: ({ verification }) => {
            requireUserVerification(
              verification.registrationInfo?.userVerified ?? false,
            );
          },
        },
        authentication: {
          afterVerification: ({ verification }) => {
            requireUserVerification(
              verification.authenticationInfo.userVerified,
            );
          },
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
