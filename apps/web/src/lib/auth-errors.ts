import type { AuthActionError } from "#lib/auth-client.ts";

/** Translation keys under `auth.errors`. */
export type AuthErrorKey =
  | "invalidCredentials"
  | "accountExists"
  | "invalidCode"
  | "tooManyRequests"
  | "weakPassword"
  | "generic";

/**
 * Maps a Better Auth client error to a translation key.
 *
 * @param error - `error` from a Better Auth client call
 * @returns Key under `auth.errors`
 * @example authErrorKey({ status: 429 }) // "tooManyRequests"
 */
export function authErrorKey(error: AuthActionError | null): AuthErrorKey {
  if (error?.status === 429) return "tooManyRequests";
  switch (error?.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "INVALID_PASSWORD":
    case "INVALID_EMAIL":
      return "invalidCredentials";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "accountExists";
    case "INVALID_OTP":
    case "OTP_EXPIRED":
    case "TOO_MANY_ATTEMPTS":
      return "invalidCode";
    case "PASSWORD_TOO_SHORT":
    case "PASSWORD_TOO_LONG":
      return "weakPassword";
    default:
      return "generic";
  }
}

/**
 * @param error - `error` from a Better Auth sign-in call
 * @returns True when the account exists but its email is not verified yet
 */
export function isEmailNotVerified(error: AuthActionError | null): boolean {
  return error?.code === "EMAIL_NOT_VERIFIED";
}
