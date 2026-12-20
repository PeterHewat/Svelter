import { describe, expect, it } from "vitest";

import {
  BETTER_AUTH_COOKIE_STORAGE_KEY,
  hasOAuthReturnToken,
  mayHaveAuthSession,
} from "./auth-session-hint";

function storageWith(value: string | null) {
  return {
    getItem: (key: string) =>
      key === BETTER_AUTH_COOKIE_STORAGE_KEY ? value : null,
  };
}

describe("mayHaveAuthSession", () => {
  it("detects a stored session token", () => {
    const cookie = JSON.stringify({
      "better-auth.session_token": { value: "abc", expires: null },
    });
    expect(mayHaveAuthSession(storageWith(cookie))).toBe(true);
  });

  it("ignores empty, signed-out and malformed storage", () => {
    expect(mayHaveAuthSession(storageWith(null))).toBe(false);
    expect(mayHaveAuthSession(storageWith("{}"))).toBe(false);
    expect(mayHaveAuthSession(storageWith("not json"))).toBe(false);
  });
});

describe("hasOAuthReturnToken", () => {
  it("detects the ott query parameter", () => {
    expect(hasOAuthReturnToken("?ott=abc")).toBe(true);
    expect(hasOAuthReturnToken("?tab=1")).toBe(false);
  });
});
