import { describe, expect, test } from "vitest";

import { isPasskeyCeremonyCancelled, passkeyRpIdCoversHost } from "./passkey";

describe("passkeyRpIdCoversHost", () => {
  test("covers the same host and its subdomains", () => {
    expect(passkeyRpIdCoversHost("example.com", "example.com")).toBe(true);
    expect(passkeyRpIdCoversHost("example.com", "app.Example.com")).toBe(true);
    expect(passkeyRpIdCoversHost("localhost", "localhost")).toBe(true);
  });

  test("does not cover other hosts", () => {
    expect(
      passkeyRpIdCoversHost("localhost", "staging.example-web.pages.dev"),
    ).toBe(false);
    expect(passkeyRpIdCoversHost("example.com", "notexample.com")).toBe(false);
    expect(passkeyRpIdCoversHost("", "example.com")).toBe(false);
  });
});

test("isPasskeyCeremonyCancelled", () => {
  expect(isPasskeyCeremonyCancelled("AUTH_CANCELLED")).toBe(true);
  expect(isPasskeyCeremonyCancelled("ERROR_CEREMONY_ABORTED")).toBe(true);
  expect(isPasskeyCeremonyCancelled("INVALID_PASSKEY")).toBe(false);
  expect(isPasskeyCeremonyCancelled(undefined)).toBe(false);
});
