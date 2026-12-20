import { describe, expect, test } from "vitest";

import {
  SECURITY_HISTORY_MAX_EVENTS,
  SECURITY_HISTORY_RETENTION_MS,
} from "./constants";
import {
  normalizeSecurityHistoryUserAgent,
  resolveSecurityHistoryAuthMethod,
  resolveSecurityHistoryDeleteEvent,
  selectSecurityHistoryIdsToPrune,
} from "./security_history";

describe("resolveSecurityHistoryAuthMethod", () => {
  test.each([
    ["/sign-in/email", "password"],
    ["/sign-up/email", "password"],
    ["/email-otp/verify-email", "email_otp"],
    ["/passkey/verify-authentication", "passkey"],
    ["/one-tap/callback", "google"],
    ["/callback/google", "google"],
    ["/get-session", undefined],
    [undefined, undefined],
  ])("%s → %s", (path, method) => {
    expect(resolveSecurityHistoryAuthMethod(path)).toBe(method);
  });
});

describe("resolveSecurityHistoryDeleteEvent", () => {
  test("records sign-out and revocations only", () => {
    expect(resolveSecurityHistoryDeleteEvent("/sign-out")).toBe("sign_out");
    expect(resolveSecurityHistoryDeleteEvent("/revoke-session")).toBe(
      "session_revoke",
    );
    expect(resolveSecurityHistoryDeleteEvent("/revoke-other-sessions")).toBe(
      "session_revoke_others",
    );
    expect(resolveSecurityHistoryDeleteEvent("/delete-user")).toBeUndefined();
    expect(resolveSecurityHistoryDeleteEvent(null)).toBeUndefined();
  });
});

describe("selectSecurityHistoryIdsToPrune", () => {
  const now = 1_000_000_000_000;

  test("drops rows past the retention window", () => {
    const rows = [
      { id: "new", createdAt: now },
      { id: "old", createdAt: now - SECURITY_HISTORY_RETENTION_MS - 1 },
    ];
    expect(selectSecurityHistoryIdsToPrune(rows, now)).toEqual(["old"]);
  });

  test("keeps only the newest events", () => {
    const rows = Array.from(
      { length: SECURITY_HISTORY_MAX_EVENTS + 2 },
      (_, i) => ({ id: `r${i}`, createdAt: now - i }),
    );
    expect(selectSecurityHistoryIdsToPrune(rows, now)).toEqual([
      `r${SECURITY_HISTORY_MAX_EVENTS}`,
      `r${SECURITY_HISTORY_MAX_EVENTS + 1}`,
    ]);
  });
});

test("normalizeSecurityHistoryUserAgent trims, caps and drops blanks", () => {
  expect(normalizeSecurityHistoryUserAgent("  ")).toBeUndefined();
  expect(normalizeSecurityHistoryUserAgent("x".repeat(1000))).toHaveLength(256);
});
