/** localStorage key where `crossDomainClient` keeps the Better Auth cookie. */
export const BETTER_AUTH_COOKIE_STORAGE_KEY = "better-auth_cookie";

const AUTH_LOAD_REQUESTED_KEY = "svelter:auth-load-requested";

/**
 * Whether this browser holds a Better Auth session token.
 *
 * A hint only: the token may have expired or been revoked on the server.
 *
 * @param storage - Storage to read (defaults to `localStorage`)
 * @returns True when a stored session token exists
 */
export function mayHaveAuthSession(
  storage: Pick<Storage, "getItem"> | undefined = typeof localStorage ===
  "undefined"
    ? undefined
    : localStorage,
): boolean {
  if (!storage) return false;
  try {
    const raw = storage.getItem(BETTER_AUTH_COOKIE_STORAGE_KEY);
    if (!raw) return false;
    const cookies = JSON.parse(raw) as Record<string, { value?: unknown }>;
    return Object.entries(cookies).some(
      ([name, cookie]) =>
        name.includes("session_token") &&
        typeof cookie?.value === "string" &&
        cookie.value.length > 0,
    );
  } catch {
    return false;
  }
}

/**
 * Whether the URL is an OAuth return carrying a cross-domain one-time token.
 *
 * @param search - `location.search`
 */
export function hasOAuthReturnToken(search: string): boolean {
  return new URLSearchParams(search).has("ott");
}

/**
 * @returns True when this tab already started loading the auth shell
 */
export function wasAuthLoadRequested(): boolean {
  if (typeof sessionStorage === "undefined") return false;
  try {
    return sessionStorage.getItem(AUTH_LOAD_REQUESTED_KEY) === "1";
  } catch {
    return false;
  }
}

/** Remember that this tab should keep the auth shell loaded. */
export function markAuthLoadRequested(): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(AUTH_LOAD_REQUESTED_KEY, "1");
  } catch {
    // private browsing / disabled storage
  }
}

/**
 * Whether the auth shell should load on a page that does not need it.
 *
 * @returns True after a sign-in, during an OAuth return, or once this tab used auth
 */
export function shouldEagerLoadAuth(): boolean {
  return (
    mayHaveAuthSession() ||
    wasAuthLoadRequested() ||
    (typeof window !== "undefined" &&
      hasOAuthReturnToken(window.location.search))
  );
}
