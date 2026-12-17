import { describe, expect, it } from "vitest";
import { buildWebContentSecurityPolicy } from "./clerk-csp";
import { buildMarketingContentSecurityPolicy } from "./pages-edge";
import {
  cloudflareAnalyticsToken,
  cloudflareBeaconConfig,
} from "./web-analytics";

const token = "0123456789abcdef0123456789abcdef";

describe("cloudflareAnalyticsToken", () => {
  it("accepts 32 hex characters only", () => {
    expect(cloudflareAnalyticsToken(` ${token} `)).toBe(token);
    expect(cloudflareAnalyticsToken("")).toBeNull();
    expect(cloudflareAnalyticsToken(undefined)).toBeNull();
    expect(cloudflareAnalyticsToken("not-a-token")).toBeNull();
  });

  it("configures the beacon without SPA tracking", () => {
    expect(JSON.parse(cloudflareBeaconConfig(token))).toEqual({
      token,
      spa: false,
    });
  });
});

describe("analytics in the CSP", () => {
  it("stays out of both policies without a valid token", () => {
    for (const csp of [
      buildWebContentSecurityPolicy({ analyticsToken: "bad" }),
      buildMarketingContentSecurityPolicy({}),
    ]) {
      expect(csp).not.toContain("cloudflareinsights");
    }
  });

  it("allows the beacon script and its endpoint with a token", () => {
    for (const csp of [
      buildWebContentSecurityPolicy({ analyticsToken: token }),
      buildMarketingContentSecurityPolicy({ analyticsToken: token }),
    ]) {
      expect(csp).toMatch(
        /script-src [^;]*https:\/\/static\.cloudflareinsights\.com/,
      );
      expect(csp).toMatch(/connect-src [^;]*https:\/\/cloudflareinsights\.com/);
    }
  });
});
