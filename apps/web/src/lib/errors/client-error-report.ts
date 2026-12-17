import {
  errorFingerprint,
  scrubErrorMessage,
  scrubRoute,
  scrubStack,
} from "./scrub-client-error";

/** A scrubbed report, the argument of Convex `clientErrors.report`. */
export type ClientErrorReport = {
  fingerprint: string;
  message: string;
  stack: string;
  route: string;
  release: string;
};

/** Reports sent per page load at most; the server also rate-limits. */
export const MAX_REPORTS_PER_SESSION = 5;

/** Stacks from browser extensions are not the app's errors. */
const EXTENSION_STACK = /(?:chrome|moz|safari(?:-web)?)-extension:\/\//;

/** Benign browser noise that says nothing about the app. */
const IGNORED_MESSAGES = [/^ResizeObserver loop/, /^Script error\.?$/];

/**
 * Builds a scrubbed report from an `error` or `unhandledrejection` value,
 * or `null` when it should not be sent.
 *
 * @param reason - Thrown value (`ErrorEvent.error`, rejection reason, …)
 * @param fallbackMessage - `ErrorEvent.message` when nothing was thrown
 * @param pathname - Current `location.pathname`
 * @param release - Build id (`$app/env` `version`)
 * @returns The report, or `null` for extension errors and known noise
 * @example buildClientErrorReport(new TypeError("x"), "", "/tasks", "abc")
 */
export function buildClientErrorReport(
  reason: unknown,
  fallbackMessage: string,
  pathname: string,
  release: string,
): ClientErrorReport | null {
  const rawMessage =
    reason instanceof Error
      ? `${reason.name}: ${reason.message}`
      : typeof reason === "string"
        ? reason
        : fallbackMessage;
  const rawStack = reason instanceof Error ? reason.stack : undefined;
  if (rawStack && EXTENSION_STACK.test(rawStack)) return null;
  const message = scrubErrorMessage(rawMessage);
  if (!message || IGNORED_MESSAGES.some((pattern) => pattern.test(message))) {
    return null;
  }
  const stack = scrubStack(rawStack);
  return {
    fingerprint: errorFingerprint(message, stack),
    message,
    stack,
    route: scrubRoute(pathname),
    release,
  };
}

/**
 * Listens for uncaught errors and unhandled rejections and sends each
 * distinct one once, at most {@link MAX_REPORTS_PER_SESSION} per page load.
 * Send failures are swallowed: reporting must never break the page.
 *
 * @param options - Report sender and build id
 * @returns Removes the listeners
 */
export function installClientErrorReporting(options: {
  send: (report: ClientErrorReport) => Promise<unknown>;
  release: string;
}): () => void {
  const seen = new Set<string>();

  function handle(reason: unknown, fallbackMessage: string) {
    if (seen.size >= MAX_REPORTS_PER_SESSION) return;
    const report = buildClientErrorReport(
      reason,
      fallbackMessage,
      location.pathname,
      options.release,
    );
    if (!report || seen.has(report.fingerprint)) return;
    seen.add(report.fingerprint);
    void options.send(report).catch(() => {});
  }

  const onError = (event: ErrorEvent) => handle(event.error, event.message);
  const onRejection = (event: PromiseRejectionEvent) =>
    handle(event.reason, "Unhandled rejection");
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  };
}

/**
 * Sender that posts reports with a `ConvexHttpClient`, imported on the first
 * error so pages without errors download nothing extra. Reports carry no
 * auth token: the server stores no user id and limits per deployment.
 *
 * @param convexUrl - `PUBLIC_CONVEX_URL`
 * @returns `send` for {@link installClientErrorReporting}
 */
export function convexErrorReportSender(
  convexUrl: string,
): (report: ClientErrorReport) => Promise<unknown> {
  let client: Promise<import("convex/browser").ConvexHttpClient> | undefined;
  return async (report) => {
    client ??= import("convex/browser").then(
      ({ ConvexHttpClient }) => new ConvexHttpClient(convexUrl),
    );
    const { api } = await import("@convex/api");
    return (await client).mutation(api.clientErrors.report, report);
  };
}
