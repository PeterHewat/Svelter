/** Routes and query params that require the deferred auth shell. */
const AUTH_ROUTE_PREFIXES = ["/tasks", "/user", "/login"] as const;

/**
 * @returns True when the URL includes `?auth=login`
 */
export function hasAuthLoginParam(
  searchParams: Pick<URLSearchParams, "get">,
): boolean {
  return searchParams.get("auth") === "login";
}

/**
 * Removes `auth=login` from a query string.
 *
 * @returns True when the param was removed
 */
export function stripAuthLoginFromSearchParams(
  searchParams: URLSearchParams,
): boolean {
  if (!hasAuthLoginParam(searchParams)) return false;
  searchParams.delete("auth");
  return true;
}

/**
 * Same-page URL without the `auth=login` query param.
 *
 * @param url - Current page URL
 * @returns Clean path when `auth=login` was present, else `null`
 */
export function urlWithoutAuthLoginParam(
  url: Pick<URL, "pathname" | "search" | "hash">,
): string | null {
  const params = new URLSearchParams(url.search);
  if (!stripAuthLoginFromSearchParams(params)) return null;
  const search = params.toString();
  return `${url.pathname}${search ? `?${search}` : ""}${url.hash}`;
}

/**
 * Whether the current route should load the auth shell before rendering page content.
 *
 * @param pathname - Current path (e.g. `/tasks`)
 * @param searchParams - Current query string
 */
export function needsAuthForRoute(
  pathname: string,
  searchParams: Pick<URLSearchParams, "get">,
): boolean {
  return (
    AUTH_ROUTE_PREFIXES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    ) ||
    hasAuthLoginParam(searchParams) ||
    Boolean(searchParams.get("ott"))
  );
}
