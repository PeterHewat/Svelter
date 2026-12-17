/**
 * Global sign-in dialog state.
 */
import { requestAuthLoad } from "#lib/auth-load.svelte.ts";
import { safeRedirectPath } from "#lib/safe-redirect.ts";

export type AuthModalView = "sign-in" | "sign-up";

export type OpenAuthModalOptions = {
  /** Initial view (defaults to sign-in). */
  view?: AuthModalView;
};

export const authModal = $state({
  /** Whether the dialog is open (it renders once the auth shell has loaded). */
  open: false,
  /** Same-origin path to navigate to after sign-in (e.g. `/tasks`). */
  redirectTo: null as string | null,
  /** View shown when the dialog opens. */
  view: "sign-in" as AuthModalView,
});

/**
 * Open the sign-in dialog, loading the auth shell first if needed.
 *
 * @param redirectTo - Optional post-sign-in path
 * @param options - Initial view
 */
export function openAuthModal(
  redirectTo?: string,
  options?: OpenAuthModalOptions,
): void {
  requestAuthLoad();
  authModal.open = true;
  authModal.redirectTo = safeRedirectPath(redirectTo);
  authModal.view = options?.view ?? "sign-in";
}

/** Close the dialog and forget its redirect. */
export function closeAuthModal(): void {
  authModal.open = false;
  authModal.redirectTo = null;
  authModal.view = "sign-in";
}
