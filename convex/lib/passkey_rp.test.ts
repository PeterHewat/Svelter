import { describe, expect, test } from "vitest";

import {
  passkeyOriginsSharingRpId,
  passkeyRpIdFromSiteUrl,
} from "./passkey_rp";

describe("passkeyRpIdFromSiteUrl", () => {
  test("uses the site's hostname", () => {
    expect(passkeyRpIdFromSiteUrl("https://example.com/")).toBe("example.com");
    expect(passkeyRpIdFromSiteUrl("http://localhost:3000")).toBe("localhost");
  });

  test("rejects a value that is not a URL", () => {
    expect(() => passkeyRpIdFromSiteUrl("not a url")).toThrow();
  });
});

describe("passkeyOriginsSharingRpId", () => {
  test("keeps the site and its subdomains, drops other hosts", () => {
    expect(
      passkeyOriginsSharingRpId("https://example.com", [
        "https://app.example.com/",
        "https://staging.example-web.pages.dev",
        "https://notexample.com",
        "",
        "nonsense",
      ]),
    ).toEqual(["https://example.com", "https://app.example.com"]);
  });

  test("shares localhost across ports", () => {
    expect(
      passkeyOriginsSharingRpId("http://localhost:3000", [
        "http://localhost:3000",
        "http://localhost:4173",
      ]),
    ).toEqual(["http://localhost:3000", "http://localhost:4173"]);
  });
});
