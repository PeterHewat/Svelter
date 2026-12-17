import { convexSiteUrl } from "#lib/convex-site-url.ts";
import { loadWebEnv } from "#lib/web-env.ts";
import {
  convexClient,
  crossDomainClient,
} from "@convex-dev/better-auth/client/plugins";
import type { BetterAuthClientPlugin } from "better-auth/client";
import { emailOTPClient, oneTapClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/svelte";

const { convexUrl, googleClientId } = loadWebEnv();

/** Whether Google sign-in (button and One Tap) is configured. */
export const isGoogleAuthConfigured = Boolean(googleClientId);

/**
 * The email-OTP and One Tap plugins are cast: their published types do not
 * fit `BetterAuthClientPlugin` in declaration emit, which would break
 * `typecheck`. {@link emailOtp} and {@link promptGoogleOneTap} restore types
 * for the calls the app makes.
 */
const plugins = [
  convexClient(),
  crossDomainClient(),
  emailOTPClient() as unknown as BetterAuthClientPlugin,
  ...(googleClientId
    ? [
        oneTapClient({
          clientId: googleClientId,
          promptOptions: { maxAttempts: 1 },
        }) as unknown as BetterAuthClientPlugin,
      ]
    : []),
];

/**
 * Better Auth browser client. Talks to the Convex `.convex.site` origin and
 * keeps the session in localStorage (`crossDomainClient`), because the app and
 * Convex live on different origins.
 */
export const authClient = createAuthClient({
  baseURL: convexUrl
    ? convexSiteUrl(convexUrl)
    : "https://convex-not-configured.invalid",
  plugins,
});

export type AppAuthClient = typeof authClient;

/** Error shape Better Auth client calls return in `{ data, error }`. */
export type AuthActionError = {
  message?: string;
  code?: string;
  status?: number;
};

type AuthActionResult = { data?: unknown; error: AuthActionError | null };

/**
 * Email one-time-code actions: verification after sign-up, and password reset.
 *
 * @example await emailOtp.requestPasswordReset({ email });
 */
export const emailOtp = authClient.emailOtp as unknown as {
  sendVerificationOtp: (input: {
    email: string;
    type: "email-verification";
  }) => Promise<AuthActionResult>;
  verifyEmail: (input: {
    email: string;
    otp: string;
  }) => Promise<AuthActionResult>;
  requestPasswordReset: (input: { email: string }) => Promise<AuthActionResult>;
  resetPassword: (input: {
    email: string;
    otp: string;
    password: string;
  }) => Promise<AuthActionResult>;
};

/**
 * Shows Google One Tap when Google is configured. Resolves without signing in
 * when the browser or the user declines; the caller keeps its own UI open.
 *
 * @param onSignedIn - Called after One Tap created a session
 */
export async function promptGoogleOneTap(
  onSignedIn: () => void,
): Promise<void> {
  if (!isGoogleAuthConfigured) return;
  const client = authClient as unknown as {
    oneTap: (options: {
      fetchOptions: { onSuccess: () => void };
    }) => Promise<void>;
  };
  try {
    await client.oneTap({ fetchOptions: { onSuccess: onSignedIn } });
  } catch {
    // One Tap is optional: blocked third-party sign-in or a dismissed prompt.
  }
}
