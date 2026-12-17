import { signOutOfAuth } from "#lib/auth-session.ts";
import { isAuthEnabled } from "#lib/backend.ts";
import { useAuthSession } from "#lib/use-auth-session.svelte.ts";

const disabledAuth = {
  isLoading: false,
  isAuthenticated: false,
  user: null,
  signOut: async () => {},
};

/**
 * App-facing auth state for UI gates. Call inside the auth shell.
 *
 * @returns Loading state, the signed-in user (or null) and `signOut`
 */
export function useAppAuth() {
  if (!isAuthEnabled()) {
    return disabledAuth;
  }

  const session = useAuthSession();

  const isLoading = $derived(session.isPending && !session.data);
  const user = $derived(session.data?.user ?? null);

  return {
    get isLoading() {
      return isLoading;
    },
    get isAuthenticated() {
      return Boolean(session.data?.session);
    },
    get user() {
      return user;
    },
    signOut: signOutOfAuth,
  };
}
