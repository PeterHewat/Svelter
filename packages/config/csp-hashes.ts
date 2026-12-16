/** SHA-256 CSP sources for inline `<script>` elements in built HTML. */

import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const INLINE_SCRIPT_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const TYPE_ATTR_RE = /\btype\s*=\s*["']?([^"'\s>]+)/i;
const EXECUTABLE_TYPES = new Set([
  "",
  "module",
  "text/javascript",
  "application/javascript",
]);

/**
 * Whether a `<script>` start tag's attributes describe inline code the browser runs.
 * External (`src`) and data blocks (`application/ld+json`) are not covered by `script-src` hashes.
 *
 * @param attrs - Attribute text between `<script` and `>`
 */
function isExecutableInline(attrs: string): boolean {
  if (/\bsrc\s*=/i.test(attrs)) return false;
  const type = TYPE_ATTR_RE.exec(attrs)?.[1]?.toLowerCase() ?? "";
  return EXECUTABLE_TYPES.has(type);
}

/**
 * SHA-256 CSP hashes for inline executable `<script>` bodies in one document.
 *
 * @param html - HTML document text
 * @returns CSP source expressions like `'sha256-…'`
 * @example
 * inlineScriptCspHashes("<script>go()</script>"); // ["'sha256-…'"]
 */
export function inlineScriptCspHashes(html: string): string[] {
  const hashes: string[] = [];
  for (const [, attrs = "", body = ""] of html.matchAll(INLINE_SCRIPT_RE)) {
    if (!body || !isExecutableInline(attrs)) continue;
    const digest = createHash("sha256").update(body, "utf8").digest("base64");
    hashes.push(`'sha256-${digest}'`);
  }
  return hashes;
}

/**
 * Unique inline-script CSP hashes from every `.html` file under `dir`, sorted for stable output.
 *
 * @param dir - Build output directory
 * @returns CSP source expressions; empty when the directory is missing or has none
 */
export function inlineScriptCspHashesFromBuildDir(dir: string): string[] {
  const hashes = new Set<string>();
  let entries: string[];
  try {
    entries = readdirSync(dir, { recursive: true, encoding: "utf8" });
  } catch {
    return [];
  }
  for (const entry of entries) {
    if (!entry.endsWith(".html")) continue;
    for (const hash of inlineScriptCspHashes(
      readFileSync(join(dir, entry), "utf8"),
    )) {
      hashes.add(hash);
    }
  }
  return [...hashes].sort();
}
