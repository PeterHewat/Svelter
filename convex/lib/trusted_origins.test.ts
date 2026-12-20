import { afterEach, describe, expect, it, vi } from "vitest";

import {
  AUTH_SITE_URL_UNCONFIGURED,
  corsHeadersForTrustedOrigin,
  isTrustedAppOrigin,
  resolveAuthSiteUrl,
  trustedAppOrigins,
} from "./trusted_origins";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("trustedAppOrigins", () => {
  it("trusts only the production SITE_URL", () => {
    vi.stubEnv("SITE_URL", "https://example.com/");
    vi.stubEnv("PAGES_WEB_PROJECT", "acme-web");
    expect(trustedAppOrigins()).toEqual(["https://example.com"]);
  });

  it("adds local origins and staging when SITE_URL is local", () => {
    vi.stubEnv("SITE_URL", "http://localhost:3000");
    vi.stubEnv("PAGES_WEB_PROJECT", "acme-web");
    expect(trustedAppOrigins()).toEqual([
      "http://localhost:3000",
      "http://localhost:4000",
      "https://staging.acme-web.pages.dev",
    ]);
  });

  it("trusts nothing on a deployment without SITE_URL", () => {
    vi.stubEnv("SITE_URL", "");
    vi.stubEnv("CONVEX_SITE_URL", "https://x.convex.site");
    expect(trustedAppOrigins()).toEqual([]);
    expect(resolveAuthSiteUrl()).toBe(AUTH_SITE_URL_UNCONFIGURED);
  });
});

describe("corsHeadersForTrustedOrigin", () => {
  it("echoes a trusted origin and omits an untrusted one", () => {
    vi.stubEnv("SITE_URL", "https://example.com");
    expect(isTrustedAppOrigin("https://evil.test")).toBe(false);
    expect(
      corsHeadersForTrustedOrigin("https://example.com")[
        "Access-Control-Allow-Origin"
      ],
    ).toBe("https://example.com");
    expect(
      corsHeadersForTrustedOrigin("https://evil.test")[
        "Access-Control-Allow-Origin"
      ],
    ).toBeUndefined();
  });
});
