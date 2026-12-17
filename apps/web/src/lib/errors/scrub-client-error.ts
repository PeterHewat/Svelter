/**
 * Scrubbing for browser error reports. Reports must never carry user text,
 * ids or contact details, so everything that could hold them is replaced
 * before a report leaves the browser.
 */

const MESSAGE_MAX = 300;
const STACK_FRAMES_MAX = 10;
const FRAME_MAX = 200;

/**
 * Replaces quoted text, URLs, emails, ids and numbers with placeholders.
 *
 * @param text - Any untrusted text
 * @returns The text with every value-like token replaced
 */
function maskValues(text: string): string {
  return (
    text
      // Quoted text: "…", '…', `…`, “…”, ‘…’, «…»
      .replace(/"[^"]*"|'[^']*'|`[^`]*`|“[^”]*”|‘[^’]*’|«[^»]*»/g, "<q>")
      .replace(/\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g, "<email>")
      .replace(/\b(?:https?|blob|data|file):[^\s)]*/gi, "<url>")
      .replace(
        /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
        "<id>",
      )
      // Long tokens with digits (Convex ids, hashes, tokens)
      .replace(/\b(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{16,}\b/g, "<id>")
      .replace(/-?\d+(?:[.,]\d+)*/g, "<n>")
  );
}

/**
 * Scrubs an error message for a report.
 *
 * @param message - Raw error message
 * @returns At most 300 characters of the first line, with values masked
 * @example scrubErrorMessage("TypeError: Cannot read 'x' of row 4") // "TypeError: Cannot read <q> of row <n>"
 */
export function scrubErrorMessage(message: string): string {
  const firstLine = message.trim().split("\n")[0] ?? "";
  return maskValues(firstLine).replace(/\s+/g, " ").slice(0, MESSAGE_MAX);
}

/**
 * Reduces a stack frame's script URL to its path, which names a bundled
 * chunk and not user data.
 */
function scrubFrameUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.pathname;
    }
  } catch {
    // Not a URL: fall through.
  }
  return "<script>";
}

/** V8 (`at fn (url:1:2)` or `at url:1:2`) and Firefox/Safari (`fn@url:1:2`) frames. */
const V8_FRAME = /^\s*at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?$/;
const GECKO_FRAME = /^(.*?)@(.+?):(\d+):(\d+)$/;

/**
 * Keeps only parsable stack frames: function name, script path, line and
 * column. The message line and anything else in the stack is dropped.
 *
 * @param stack - Raw `Error.stack`
 * @returns Up to 10 frames, one per line, as `at fn (path:line:col)`
 */
export function scrubStack(stack: string | undefined): string {
  if (!stack) return "";
  const frames: string[] = [];
  for (const line of stack.split("\n")) {
    const match = line.match(V8_FRAME) ?? line.trim().match(GECKO_FRAME);
    if (!match) continue;
    const [, fn, url, row, col] = match;
    const name = (fn ?? "").replace(/[^\w$.<>[\] ]/g, "").trim() || "<anon>";
    frames.push(
      `at ${name} (${scrubFrameUrl(url!)}:${row}:${col})`.slice(0, FRAME_MAX),
    );
    if (frames.length === STACK_FRAMES_MAX) break;
  }
  return frames.join("\n");
}

/** Static route segments (`src/routes`); anything else may be user data. */
const KNOWN_SEGMENTS = new Set(["login", "tasks", "user"]);

/**
 * Keeps the app's static route segments and replaces every other segment
 * (ids, mistyped paths) with `:id`; drops the
 * query and hash.
 *
 * @param pathname - `location.pathname`
 * @returns e.g. `/tasks/:id`
 */
export function scrubRoute(pathname: string): string {
  const path = pathname.split(/[?#]/)[0] ?? "";
  const segments = path
    .split("/")
    .filter(Boolean)
    .map((segment) => (KNOWN_SEGMENTS.has(segment) ? segment : ":id"));
  return `/${segments.join("/")}`.slice(0, 200);
}

/**
 * Stable 64-bit FNV-1a hash of the scrubbed message and first frame, so one
 * bug groups into one fingerprint across users.
 *
 * @param message - Scrubbed message
 * @param stack - Scrubbed stack
 * @returns 16 lowercase hex characters
 */
export function errorFingerprint(message: string, stack: string): string {
  const input = `${message}\n${stack.split("\n")[0] ?? ""}`;
  let hash = 0xcbf29ce484222325n;
  for (let index = 0; index < input.length; index++) {
    hash ^= BigInt(input.charCodeAt(index));
    hash = (hash * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return hash.toString(16).padStart(16, "0");
}
