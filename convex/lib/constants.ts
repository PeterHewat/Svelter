/** Maximum tasks an anonymous (guest) user may create in the demo. */
export const ANONYMOUS_TASK_LIMIT = 3;

/** Maximum tasks a signed-in user may create in the demo. */
export const SIGNED_IN_TASK_LIMIT = 10;

/** JWT audience for anonymous and Better Auth Convex tokens. */
export const CONVEX_JWT_AUDIENCE = "convex";

/** Guests idle this long are deleted with their tasks by the daily purge. */
export const GUEST_STALE_MS = 30 * 24 * 60 * 60 * 1000;

/** A guest's `guestLastSeenAt` is rewritten at most this often. */
export const GUEST_SEEN_REFRESH_MS = 24 * 60 * 60 * 1000;

/** Guests deleted in one purge mutation before it reschedules itself. */
export const GUEST_PURGE_PAGE_SIZE = 50;

/** Prefix for anonymous user ids stored as JWT `sub` / `tasks.userId`. */
export const ANON_USER_ID_PREFIX = "anon_";

/** Client error reports are kept 30 days. */
export const CLIENT_ERROR_RETENTION_DAYS = 30;

/** Rows deleted in one retention mutation before it reschedules itself. */
export const RETENTION_BATCH = 200;

/** Longest stored client error message, in characters. */
export const CLIENT_ERROR_MESSAGE_MAX = 300;

/** Longest stored client error stack, in characters. */
export const CLIENT_ERROR_STACK_MAX = 2000;

/** Longest stored route or release string, in characters. */
export const CLIENT_ERROR_FIELD_MAX = 200;

/** Security-history events kept per account (newest first). */
export const SECURITY_HISTORY_MAX_EVENTS = 50;

/** Security-history events older than this are pruned. */
export const SECURITY_HISTORY_RETENTION_MS = 90 * 24 * 60 * 60 * 1000;

/** Longest stored IP address in security history, in characters. */
export const SECURITY_HISTORY_IP_MAX = 64;

/** Longest stored user-agent in security history, in characters. */
export const SECURITY_HISTORY_USER_AGENT_MAX = 256;
