import { authClient } from "#lib/auth-client.ts";
import { convexAuthReady } from "#lib/convex-auth-ready.svelte.ts";

/**
 * Signs out of Better Auth and clears the session kept in localStorage.
 *
 * The Convex sync component then switches the client back to a guest token.
 */
export async function signOutOfAuth(): Promise<void> {
  convexAuthReady.ready = false;
  await authClient.signOut({ fetchOptions: { throw: false } });
  authClient.updateSession();
}

/**
 * @param error - Convex client or query error
 * @returns True when Convex refused the caller's identity
 */
export function isConvexAuthRejection(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes("Not authenticated");
}
