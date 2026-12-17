/**
 * Keeps only same-origin absolute paths (`/tasks`), never `//host`, `/\host`
 * or full URLs, so a redirect parameter cannot send users off-site.
 *
 * @param path - Candidate redirect path
 * @returns The path, or null when it is not a safe in-app path
 * @example safeRedirectPath("//evil.test") // null
 */
export function safeRedirectPath(
  path: string | null | undefined,
): string | null {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return null;
  if (path.includes("\\")) return null;
  return path;
}
