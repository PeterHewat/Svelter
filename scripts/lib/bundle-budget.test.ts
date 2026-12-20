import { describe, expect, test } from "bun:test";
import { gzipSync } from "node:zlib";

import {
  assertJavaScriptBudget,
  type BundleFile,
  measureJavaScript,
} from "./bundle-budget.ts";

const file = (path: string, text: string): BundleFile => ({
  path,
  bytes: new TextEncoder().encode(text),
});
describe("JavaScript budgets", () => {
  test("counts SvelteKit imports and preloads once, with workers and lazy chunks in total", () => {
    const measured = measureJavaScript([
      file(
        "index.html",
        '<link rel="modulepreload" href="/app.js"><script>import("/app.js")</script>',
      ),
      file("app.js", "initial"),
      file("worker.js", "worker"),
      file("lazy.js", "lazy"),
    ]);
    expect(measured.initialBytes).toBe(
      gzipSync('import("/app.js")').length + gzipSync("initial").length,
    );
    expect(measured.totalBytes).toBe(
      gzipSync("initial").length +
        gzipSync("worker").length +
        gzipSync("lazy").length,
    );
  });
  test("finds the largest page, resolves relative scripts, and ignores external scripts and JSON", () => {
    const measured = measureJavaScript([
      file(
        "index.html",
        '<script src="https://external.example/analytics.js"></script><script type="application/ld+json">{}</script>',
      ),
      file("en/page.html", '<script src="../init.js?v=1"></script>'),
      file("init.js", "init"),
    ]);
    expect(measured.page).toBe("en/page.html");
    expect(measured.initialBytes).toBe(gzipSync("init").length);
  });
  test("allows zero JavaScript but refuses missing HTML and missing local assets", () => {
    expect(measureJavaScript([file("index.html", "Static")]).initialBytes).toBe(
      0,
    );
    expect(() => measureJavaScript([])).toThrow("no HTML");
    expect(() =>
      measureJavaScript([
        file("index.html", '<script src="/missing.js"></script>'),
      ]),
    ).toThrow("missing JavaScript");
  });
  test("rejects either limit and accepts the exact limit", () => {
    const measured = {
      initialBytes: 1024,
      totalBytes: 2048,
      page: "index.html",
    };
    expect(() =>
      assertJavaScriptBudget("web", measured, {
        initialGzipKiB: 1,
        totalGzipKiB: 2,
      }),
    ).not.toThrow();
    expect(() =>
      assertJavaScriptBudget("web", measured, {
        initialGzipKiB: 0.5,
        totalGzipKiB: 2,
      }),
    ).toThrow("exceeds");
    expect(() =>
      assertJavaScriptBudget("web", measured, {
        initialGzipKiB: 1,
        totalGzipKiB: 1,
      }),
    ).toThrow("exceeds");
  });
});
