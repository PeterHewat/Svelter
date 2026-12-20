import { afterEach, describe, expect, it, vi } from "vitest";

import {
  buildOtpEmailContent,
  parseEmailFromDisplayName,
  sendOtpEmail,
  shouldSkipEmail,
} from "./emails";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("parseEmailFromDisplayName", () => {
  it("reads the display name", () => {
    expect(parseEmailFromDisplayName('"Acme" <noreply@acme.com>')).toBe("Acme");
    expect(parseEmailFromDisplayName("noreply@acme.com")).toBeNull();
  });
});

describe("buildOtpEmailContent", () => {
  it("brands the subject and escapes the code", () => {
    const mail = buildOtpEmailContent(
      "Acme <noreply@acme.com>",
      "forget-password",
      "<12>",
    );
    expect(mail.subject).toBe("Reset your Acme password");
    expect(mail.html).toContain("&lt;12&gt;");
  });
});

describe("shouldSkipEmail", () => {
  it("never skips on a production SITE_URL", () => {
    vi.stubEnv("SITE_URL", "https://example.com");
    expect(shouldSkipEmail("e2e.test@example.com", false)).toBe(false);
  });

  it("skips E2E mail and unconfigured mail on the dev deployment", () => {
    vi.stubEnv("SITE_URL", "http://localhost:3000");
    expect(shouldSkipEmail("e2e.test@example.com", true)).toBe(true);
    expect(shouldSkipEmail("ada@example.com", false)).toBe(true);
    expect(shouldSkipEmail("ada@example.com", true)).toBe(false);
  });
});

describe("sendOtpEmail", () => {
  it("fails closed without Resend outside local dev", async () => {
    vi.stubEnv("SITE_URL", "https://example.com");
    vi.stubEnv("RESEND_API_KEY", "");
    await expect(
      sendOtpEmail("ada@example.com", "123456", "email-verification"),
    ).rejects.toThrow(/RESEND_API_KEY/);
  });

  it("posts to Resend when configured", async () => {
    vi.stubEnv("SITE_URL", "https://example.com");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "Acme <noreply@acme.com>");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendOtpEmail("ada@example.com", "123456", "sign-in");
    expect(fetchMock).toHaveBeenCalledOnce();
    const body = JSON.parse(
      (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1]
        .body as string,
    );
    expect(body.to).toEqual(["ada@example.com"]);
    expect(body.subject).toBe("Your Acme sign-in code");
  });
});
