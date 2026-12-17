import { authClient } from "#lib/auth-client.ts";

export type AuthSessionSnapshot = {
  data: {
    user: {
      id: string;
      name: string;
      email: string;
      emailVerified?: boolean;
      image?: string | null;
    };
    session: { id: string; token?: string };
  } | null;
  isPending: boolean;
  error: unknown;
};

/**
 * Better Auth's session atom as Svelte 5 state.
 *
 * Call during component initialization (inside the auth shell).
 *
 * @returns Reactive getters for the session and its loading state
 */
export function useAuthSession() {
  const sessionAtom = authClient.useSession();
  let snapshot = $state<AuthSessionSnapshot>(
    sessionAtom.get() as AuthSessionSnapshot,
  );

  $effect(() =>
    sessionAtom.subscribe((value) => {
      snapshot = value as AuthSessionSnapshot;
    }),
  );

  return {
    get data() {
      return snapshot.data;
    },
    get isPending() {
      return snapshot.isPending;
    },
  };
}
