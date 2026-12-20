import { afterEach, describe, expect, it, vi } from "vitest";

import {
  e2eProvisionSecretMatches,
  isE2eBetterAuthProvisionAllowed,
  isE2eProvisionerEmail,
  isTrustedE2eProvisionOrigin,
} from "./e2e_better_auth";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("isE2eProvisionerEmail", () => {
  it("accepts only e2e.test addresses", () => {
    expect(isE2eProvisionerEmail("e2e.test@example.com")).toBe(true);
    expect(isE2eProvisionerEmail("ada@example.com")).toBe(false);
    expect(isE2eProvisionerEmail("e2e.test@your-domain.com")).toBe(false);
  });
});

describe("isE2eBetterAuthProvisionAllowed", () => {
  it("needs a local SITE_URL and the flag", () => {
    vi.stubEnv("E2E_AUTH_PROVISION_ENABLED", "true");
    vi.stubEnv("SITE_URL", "https://example.com");
    expect(isE2eBetterAuthProvisionAllowed()).toBe(false);
    vi.stubEnv("SITE_URL", "http://localhost:3000");
    expect(isE2eBetterAuthProvisionAllowed()).toBe(true);
    vi.stubEnv("E2E_AUTH_PROVISION_ENABLED", "");
    expect(isE2eBetterAuthProvisionAllowed()).toBe(false);
  });
});

describe("e2eProvisionSecretMatches", () => {
  it("compares against the dashboard secret", async () => {
    vi.stubEnv("E2E_AUTH_PROVISION_SECRET", "s3cret");
    expect(await e2eProvisionSecretMatches("s3cret")).toBe(true);
    expect(await e2eProvisionSecretMatches("nope")).toBe(false);
    expect(await e2eProvisionSecretMatches(null)).toBe(false);
    vi.stubEnv("E2E_AUTH_PROVISION_SECRET", "");
    expect(await e2eProvisionSecretMatches("")).toBe(false);
  });
});

describe("isTrustedE2eProvisionOrigin", () => {
  it("allows only local origins", () => {
    expect(isTrustedE2eProvisionOrigin("http://localhost:3000")).toBe(true);
    expect(isTrustedE2eProvisionOrigin("https://example.com")).toBe(false);
    expect(isTrustedE2eProvisionOrigin(null)).toBe(false);
  });
});
