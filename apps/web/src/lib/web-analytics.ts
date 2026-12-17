import {
  CF_ANALYTICS_SCRIPT_URL,
  cloudflareAnalyticsToken,
  cloudflareBeaconConfig,
} from "@repo/config/web-analytics";

/**
 * Pages whose path carries no id. The beacon is loaded only when the app
 * opens on one of them, and with `spa: false`, so ids in later paths (and
 * unknown paths a user typed) never reach analytics. Add new id-free routes here.
 */
const ANALYTICS_PATHS = new Set(["/", "/login", "/tasks", "/user"]);

/**
 * Loads the Cloudflare Web Analytics beacon (cookieless page views) when the
 * build has a valid `PUBLIC_CF_ANALYTICS_TOKEN` and the app opened on a page
 * without ids.
 *
 * @param token - `PUBLIC_CF_ANALYTICS_TOKEN`
 * @param pathname - `location.pathname` at startup
 * @param doc - Document to add the script to
 * @returns Whether the beacon was added
 */
export function installWebAnalytics(
  token: string | undefined,
  pathname: string,
  doc: Document = document,
): boolean {
  const valid = cloudflareAnalyticsToken(token);
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  if (!valid || !ANALYTICS_PATHS.has(path)) return false;
  const script = doc.createElement("script");
  script.defer = true;
  script.src = CF_ANALYTICS_SCRIPT_URL;
  script.dataset.cfBeacon = cloudflareBeaconConfig(valid);
  doc.head.append(script);
  return true;
}
