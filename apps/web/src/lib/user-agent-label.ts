/**
 * Short "Browser on OS" label for a stored user-agent string. Good enough to
 * recognise one's own devices in the security history; not a full parser.
 *
 * @param userAgent - `User-Agent` header saved with the event
 * @returns e.g. `Firefox on Windows`, or `null` when nothing is recognised
 *
 * @example
 * userAgentLabel("Mozilla/5.0 (Macintosh; …) Version/18.0 Safari/605.1.15"); // "Safari on macOS"
 */
export function userAgentLabel(
  userAgent: string | null | undefined,
): string | null {
  const ua = userAgent ?? "";
  if (!ua.trim()) return null;
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\/|FxiOS/.test(ua)
        ? "Firefox"
        : /Chrome\/|CriOS/.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : null;
  const os = /iPhone|iPad|iPod/.test(ua)
    ? "iOS"
    : /Android/.test(ua)
      ? "Android"
      : /Windows/.test(ua)
        ? "Windows"
        : /Mac OS X|Macintosh/.test(ua)
          ? "macOS"
          : /CrOS/.test(ua)
            ? "ChromeOS"
            : /Linux/.test(ua)
              ? "Linux"
              : null;
  if (browser && os) return `${browser} on ${os}`;
  return browser ?? os;
}
