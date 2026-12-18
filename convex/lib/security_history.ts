import {
  SECURITY_HISTORY_IP_MAX,
  SECURITY_HISTORY_MAX_EVENTS,
  SECURITY_HISTORY_RETENTION_MS,
  SECURITY_HISTORY_USER_AGENT_MAX,
} from "./constants";

/** Security events recorded for the account page. */
export const SECURITY_HISTORY_EVENT_TYPES = [
  "sign_in",
  "sign_out",
  "session_revoke",
  "session_revoke_others",
] as const;

export type SecurityHistoryEventType =
  (typeof SECURITY_HISTORY_EVENT_TYPES)[number];

/** How a sign-in happened, when the Better Auth endpoint tells us. */
export const SECURITY_HISTORY_AUTH_METHODS = [
  "password",
  "email_otp",
  "google",
  "passkey",
] as const;

export type SecurityHistoryAuthMethod =
  (typeof SECURITY_HISTORY_AUTH_METHODS)[number];

/**
 * Maps the Better Auth endpoint that created a session to its sign-in method.
 *
 * @param path - Endpoint path, e.g. `/sign-in/email`
 * @returns The method, or `undefined` when the path is not a known sign-in
 *
 * @example
 * resolveSecurityHistoryAuthMethod("/sign-in/email"); // "password"
 * resolveSecurityHistoryAuthMethod("/callback/google"); // "google"
 */
export function resolveSecurityHistoryAuthMethod(
  path: string | null | undefined,
): SecurityHistoryAuthMethod | undefined {
  if (!path) return undefined;
  if (path === "/sign-in/email" || path === "/sign-up/email") return "password";
  if (path === "/sign-in/email-otp" || path === "/email-otp/verify-email") {
    return "email_otp";
  }
  if (path.endsWith("/passkey/verify-authentication")) return "passkey";
  if (path === "/one-tap/callback" || path === "/callback/google") {
    return "google";
  }
  return undefined;
}

/**
 * Classifies a session delete by the endpoint that caused it. Expiry and
 * background cleanup have no matching path and are not recorded.
 *
 * @param path - Endpoint path that deleted the session
 * @returns The event type, or `undefined` to record nothing
 *
 * @example
 * resolveSecurityHistoryDeleteEvent("/sign-out"); // "sign_out"
 */
export function resolveSecurityHistoryDeleteEvent(
  path: string | null | undefined,
): SecurityHistoryEventType | undefined {
  switch (path) {
    case "/sign-out":
      return "sign_out";
    case "/revoke-session":
    case "/revoke-sessions":
      return "session_revoke";
    case "/revoke-other-sessions":
      return "session_revoke_others";
    default:
      return undefined;
  }
}

/**
 * Picks the rows to delete after a new event: everything past the newest
 * {@link SECURITY_HISTORY_MAX_EVENTS}, and everything older than
 * {@link SECURITY_HISTORY_RETENTION_MS}.
 *
 * @param rows - One account's rows, newest first
 * @param now - Clock for the retention cutoff
 * @returns Ids to delete
 *
 * @example
 * selectSecurityHistoryIdsToPrune([{ id: "a", createdAt: Date.now() }]); // []
 */
export function selectSecurityHistoryIdsToPrune<Id extends string>(
  rows: ReadonlyArray<{ id: Id; createdAt: number }>,
  now = Date.now(),
): Id[] {
  const cutoff = now - SECURITY_HISTORY_RETENTION_MS;
  const toDelete: Id[] = [];
  let kept = 0;
  for (const row of rows) {
    if (row.createdAt < cutoff || kept >= SECURITY_HISTORY_MAX_EVENTS) {
      toDelete.push(row.id);
    } else {
      kept += 1;
    }
  }
  return toDelete;
}

/**
 * Trims a value for storage and drops it when empty.
 *
 * @param value - Raw header or session field
 * @param max - Longest stored length
 */
function clip(value: string | null | undefined, max: number) {
  const trimmed = value?.trim();
  return trimmed ? trimmed.slice(0, max) : undefined;
}

/**
 * Normalizes an IP address for storage.
 *
 * @param ip - Raw IP, if any
 */
export function normalizeSecurityHistoryIp(ip: string | null | undefined) {
  return clip(ip, SECURITY_HISTORY_IP_MAX);
}

/**
 * Normalizes a user-agent for storage.
 *
 * @param userAgent - Raw `User-Agent` header, if any
 */
export function normalizeSecurityHistoryUserAgent(
  userAgent: string | null | undefined,
) {
  return clip(userAgent, SECURITY_HISTORY_USER_AGENT_MAX);
}
