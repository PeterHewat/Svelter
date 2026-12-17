import { setAuthShellModule } from "#lib/auth-load.svelte.ts";

let loadPromise: Promise<void> | null = null;

/**
 * Dynamically import the auth shell. Kept in its own module so Vite does not
 * attach auth-shell preload dependencies to the initial layout chunk.
 */
export function loadAuthShell(): Promise<void> {
  if (!loadPromise) {
    loadPromise = Promise.all([
      import("#lib/components/auth-shell.svelte"),
      // Prefetch only — warms the chunk before AppHeader dynamically imports it.
      import("#lib/components/app-header-account.svelte"),
    ]).then(([shellModule]) => {
      setAuthShellModule(shellModule.default);
    });
  }
  return loadPromise;
}
