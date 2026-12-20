import { describe, expect, test } from "vitest";

import {
  deriveProductionHostnames,
  deriveStagingHostnames,
  PAGES_STAGING_BRANCH,
  pagesOrigin,
  pagesProductionHostname,
  pagesStagingHostname,
} from "./hostnames";

describe("deriveProductionHostnames", () => {
  test("derives apex and www production hostnames", () => {
    expect(deriveProductionHostnames("example.com")).toEqual({
      apex: "example.com",
      webProduction: "example.com",
      marketingProduction: "www.example.com",
      productionSiteUrls: ["https://example.com"],
    });
  });
});

describe("pagesStagingHostname", () => {
  test("builds staging branch alias hostname", () => {
    expect(pagesStagingHostname("my-app-web", PAGES_STAGING_BRANCH)).toBe(
      "staging.my-app-web.pages.dev",
    );
  });
});

describe("deriveStagingHostnames", () => {
  test("returns web and marketing staging hostnames", () => {
    expect(deriveStagingHostnames("svelter-web", "svelter-marketing")).toEqual({
      web: "staging.svelter-web.pages.dev",
      marketing: "staging.svelter-marketing.pages.dev",
    });
  });
});

describe("pagesProductionHostname", () => {
  test("builds production pages.dev hostname", () => {
    expect(pagesProductionHostname("svelter-web")).toBe(
      "svelter-web.pages.dev",
    );
  });
});

describe("pagesOrigin", () => {
  test("builds production origin without branch", () => {
    expect(pagesOrigin("svelter-marketing")).toBe(
      "https://svelter-marketing.pages.dev",
    );
  });

  test("builds staging origin with branch", () => {
    expect(pagesOrigin("svelter-marketing", PAGES_STAGING_BRANCH)).toBe(
      "https://staging.svelter-marketing.pages.dev",
    );
  });
});
