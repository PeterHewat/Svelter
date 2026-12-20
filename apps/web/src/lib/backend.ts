import { isPlaceholderEnvValue } from "@repo/config/env-placeholders";

import { loadWebEnv } from "./web-env";

/**
 * Whether Convex is configured with a real deployment URL.
 */
export function isBackendEnabled(): boolean {
  const { convexUrl } = loadWebEnv();
  return Boolean(convexUrl && !isPlaceholderEnvValue(convexUrl));
}

/**
 * Whether sign-in is available. Better Auth runs on the Convex deployment, so
 * this is true whenever Convex is configured.
 */
export function isAuthEnabled(): boolean {
  return isBackendEnabled();
}
