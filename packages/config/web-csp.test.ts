import { describe, expect, test } from "vitest";

import { buildWebContentSecurityPolicy } from "./web-csp";

describe("buildWebContentSecurityPolicy", () => {
  test("allows scripts only from self, hashes and Google Identity", () => {
    const csp = buildWebContentSecurityPolicy({
      scriptHashes: ["'sha256-abc'"],
    });
    expect(csp).toContain(
      "script-src 'self' 'sha256-abc' https://accounts.google.com/gsi/client;",
    );
    expect(csp).not.toContain(
      "'unsafe-inline' https://accounts.google.com/gsi/client",
    );
    expect(csp).toContain("script-src-attr 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  test("allows Convex and Google Identity connections", () => {
    const csp = buildWebContentSecurityPolicy();
    expect(csp).toContain("wss://*.convex.cloud");
    expect(csp).toContain("https://*.convex.site");
    expect(csp).toContain("frame-src 'self' https://accounts.google.com/gsi/");
    expect(csp).not.toContain("clerk");
  });
});
