/** Maximum tasks an anonymous (guest) user may create in the demo. */
export const ANONYMOUS_TASK_LIMIT = 3;

/** Maximum tasks a signed-in user may create in the demo. */
export const SIGNED_IN_TASK_LIMIT = 10;

/** JWT audience for anonymous and Clerk Convex tokens. */
export const CONVEX_JWT_AUDIENCE = "convex";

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
