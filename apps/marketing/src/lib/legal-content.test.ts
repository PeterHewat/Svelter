import { describe, expect, it } from "vitest";

import {
  imprint,
  LEGAL_LAST_UPDATED,
  privacyPolicy,
  termsOfService,
} from "./legal-content";
import {
  isMarketingSectionVisible,
  marketingContent,
  marketingShowcase,
} from "./marketing-content";

const documents = { privacyPolicy, termsOfService, imprint };

describe("legal content", () => {
  it("dates every document with a valid ISO day", () => {
    expect(LEGAL_LAST_UPDATED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const document of Object.values(documents)) {
      expect(Number.isNaN(Date.parse(document.lastUpdated))).toBe(false);
    }
  });

  it("gives every section a unique heading and some text", () => {
    for (const document of Object.values(documents)) {
      const headings = document.sections.map((section) => section.heading);
      expect(new Set(headings).size).toBe(headings.length);
      for (const section of document.sections) {
        expect(section.blocks.length).toBeGreaterThan(0);
      }
    }
  });

  it("lists the subprocessors in the privacy policy", () => {
    expect(
      privacyPolicy.sections.some((section) => section.subprocessors),
    ).toBe(true);
  });
});

describe("subprocessors", () => {
  const rows = marketingContent.legal.security.subprocessors;

  it("names each vendor once", () => {
    const names = rows.map((row) => row.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("includes every service the template sends personal data to", () => {
    const names = rows.map((row) => row.name);
    for (const vendor of ["Resend", "Convex", "Cloudflare"]) {
      expect(names).toContain(vendor);
    }
  });
});

describe("isMarketingSectionVisible", () => {
  it("always shows sections that are not showcase placeholders", () => {
    expect(isMarketingSectionVisible("pricing")).toBe(true);
    expect(isMarketingSectionVisible("faq")).toBe(true);
  });

  it("follows the showcase flags by section key and anchor id", () => {
    expect(isMarketingSectionVisible("about")).toBe(marketingShowcase.about);
    expect(isMarketingSectionVisible("testimonial")).toBe(
      marketingShowcase.testimonials,
    );
    expect(isMarketingSectionVisible("testimonials")).toBe(
      marketingShowcase.testimonials,
    );
  });
});
