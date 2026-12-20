import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, test } from "vitest";

import {
  inlineScriptCspHashes,
  inlineScriptCspHashesFromBuildDir,
} from "./csp-hashes";

const sha = (body: string) =>
  `'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`;

describe("inlineScriptCspHashes", () => {
  test("hashes inline script bodies and skips src scripts", () => {
    const html = `<script>console.log(1)</script><script src="/app.js"></script>`;
    expect(inlineScriptCspHashes(html)).toEqual([sha("console.log(1)")]);
  });

  test("hashes module scripts but not JSON data blocks", () => {
    const html = `<script type="module">a()</script><script type="application/ld+json">{"@type":"FAQPage"}</script>`;
    expect(inlineScriptCspHashes(html)).toEqual([sha("a()")]);
  });

  test("returns no hashes for empty or external scripts", () => {
    expect(
      inlineScriptCspHashes("<script></script><script src='/a.js'></script>"),
    ).toEqual([]);
  });
});

describe("inlineScriptCspHashesFromBuildDir", () => {
  test("collects unique hashes from nested html files", () => {
    const dir = mkdtempSync(join(tmpdir(), "csp-hashes-"));
    mkdirSync(join(dir, "nested"));
    writeFileSync(join(dir, "index.html"), "<script>window.__a=1</script>");
    writeFileSync(
      join(dir, "nested", "page.html"),
      "<script>window.__a=1</script><script>window.__b=2</script>",
    );
    writeFileSync(
      join(dir, "nested", "skip.js"),
      "<script>window.__c=3</script>",
    );
    expect(inlineScriptCspHashesFromBuildDir(dir)).toEqual(
      [sha("window.__a=1"), sha("window.__b=2")].sort(),
    );
  });

  test("returns an empty list for a missing directory", () => {
    expect(
      inlineScriptCspHashesFromBuildDir(join(tmpdir(), "csp-hashes-missing")),
    ).toEqual([]);
  });
});
