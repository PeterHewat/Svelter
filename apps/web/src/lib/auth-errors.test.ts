import { expect, test } from "vitest";

import { authErrorKey, isEmailNotVerified } from "./auth-errors";

test("maps Better Auth codes to messages", () => {
  expect(authErrorKey({ code: "INVALID_EMAIL_OR_PASSWORD" })).toBe(
    "invalidCredentials",
  );
  expect(authErrorKey({ code: "USER_ALREADY_EXISTS" })).toBe("accountExists");
  expect(authErrorKey({ code: "INVALID_OTP" })).toBe("invalidCode");
  expect(authErrorKey({ code: "PASSWORD_TOO_SHORT" })).toBe("weakPassword");
  expect(authErrorKey({ status: 429, code: "X" })).toBe("tooManyRequests");
  expect(authErrorKey(null)).toBe("generic");
});

test("detects unverified email", () => {
  expect(isEmailNotVerified({ code: "EMAIL_NOT_VERIFIED" })).toBe(true);
  expect(isEmailNotVerified({ code: "OTHER" })).toBe(false);
});
