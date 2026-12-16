import { posix } from "node:path";
import { gzipSync } from "node:zlib";

export type BundleFile = { path: string; bytes: Uint8Array };
export type JsBudget = { initialGzipKiB: number; totalGzipKiB: number };

/**
 * Measures the largest HTML page's initial JavaScript and all emitted JavaScript.
 * Counts local scripts, module preloads, SvelteKit inline imports, and inline scripts.
 * External scripts are excluded; workers and lazy chunks count toward the total.
 * @param files - Files relative to the final static build directory
 * @returns Gzip byte counts and the page with the largest initial payload
 */
export function measureJavaScript(files: readonly BundleFile[]): {
  initialBytes: number;
  totalBytes: number;
  page: string;
} {
  const javascript = new Map(
    files
      .filter((file) => file.path.endsWith(".js"))
      .map((file) => [file.path, file]),
  );
  const htmlFiles = files.filter((file) => file.path.endsWith(".html"));
  if (!htmlFiles.length) throw new Error("Bundle budget: no HTML pages found");
  let initialBytes = 0;
  let page = htmlFiles[0]!.path;
  for (const htmlFile of htmlFiles) {
    const html = new TextDecoder().decode(htmlFile.bytes);
    const initial = new Set<string>();
    let inlineBytes = 0;
    const add = (source: string): void => {
      if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(source)) return;
      const pathname = decodeURIComponent(source.split(/[?#]/)[0]!);
      if (!pathname.endsWith(".js")) return;
      const path = posix.normalize(
        pathname.startsWith("/")
          ? pathname.slice(1)
          : posix.join(posix.dirname(htmlFile.path), pathname),
      );
      if (!javascript.has(path))
        throw new Error(`${htmlFile.path}: missing JavaScript asset ${source}`);
      initial.add(path);
    };
    for (const tag of html.matchAll(/<link\b[^>]*>/gi)) {
      if (!/\brel=["']modulepreload["']/i.test(tag[0])) continue;
      const source = /\bhref=["']([^"']+)["']/i.exec(tag[0])?.[1];
      if (source) add(source);
    }
    for (const script of html.matchAll(
      /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,
    )) {
      const attributes = script[1]!;
      const body = script[2]!;
      const source = /\bsrc=["']([^"']+)["']/i.exec(attributes)?.[1];
      if (source) {
        add(source);
        continue;
      }
      const type = /\btype=["']([^"']+)["']/i.exec(attributes)?.[1];
      if (
        type &&
        !["module", "text/javascript", "application/javascript"].includes(type)
      )
        continue;
      if (body.trim()) inlineBytes += gzipSync(body).byteLength;
      for (const imported of body.matchAll(
        /\bimport\(\s*["']([^"']+)["']\s*\)/g,
      ))
        add(imported[1]!);
    }
    const size =
      inlineBytes +
      [...initial].reduce(
        (sum, path) => sum + gzipSync(javascript.get(path)!.bytes).byteLength,
        0,
      );
    if (size > initialBytes) {
      initialBytes = size;
      page = htmlFile.path;
    }
  }
  return {
    initialBytes,
    totalBytes: [...javascript.values()].reduce(
      (sum, file) => sum + gzipSync(file.bytes).byteLength,
      0,
    ),
    page,
  };
}

/**
 * Fails a build when its measured initial or total JavaScript exceeds the budget.
 * @param label - Application name
 * @param measured - Gzip sizes returned by measureJavaScript
 * @param budget - Committed limits in KiB
 */
export function assertJavaScriptBudget(
  label: string,
  measured: ReturnType<typeof measureJavaScript>,
  budget: JsBudget,
): void {
  if (
    measured.initialBytes > budget.initialGzipKiB * 1024 ||
    measured.totalBytes > budget.totalGzipKiB * 1024
  ) {
    throw new Error(
      `${label}: JavaScript exceeds gzip budget (initial ${(measured.initialBytes / 1024).toFixed(1)}/${budget.initialGzipKiB} KiB on ${measured.page}, total ${(measured.totalBytes / 1024).toFixed(1)}/${budget.totalGzipKiB} KiB). Measure and explain the added cost before changing limits.`,
    );
  }
}
