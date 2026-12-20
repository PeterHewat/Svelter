import { afterEach, describe, expect, it, vi } from "vitest";

import {
  claimOttFromLocation,
  exchangeOttForSession,
  exchangeOttForSessionWithRetry,
  isOttSpentFailure,
  type OttAuthClient,
  resetOttExchangeStateForTests,
  stripOttParam,
} from "./oauth-ott-exchange";

function clientWith(
  verify: OttAuthClient["crossDomain"]["oneTimeToken"]["verify"],
) {
  return {
    crossDomain: { oneTimeToken: { verify } },
    updateSession: vi.fn(),
  } satisfies OttAuthClient;
}

afterEach(() => {
  resetOttExchangeStateForTests();
});

describe("stripOttParam", () => {
  it("removes only the token", () => {
    expect(stripOttParam(new URL("https://app.test/tasks?ott=a&x=1#h"))).toBe(
      "/tasks?x=1#h",
    );
  });
});

describe("claimOttFromLocation", () => {
  it("claims from the URL, then from the stash", () => {
    const first = claimOttFromLocation(new URL("https://app.test/?ott=tok"));
    expect(first).toEqual({ ott: "tok", strippedPath: "/" });
    expect(claimOttFromLocation(new URL("https://app.test/"))).toEqual({
      ott: "tok",
      strippedPath: null,
    });
  });
});

describe("exchangeOttForSession", () => {
  it("refreshes the session on success and settles the token", async () => {
    const client = clientWith(async () => ({
      data: { session: { token: "session" } },
      error: null,
    }));
    claimOttFromLocation(new URL("https://app.test/?ott=tok"));
    expect(await exchangeOttForSession(client, "tok")).toEqual({
      status: "success",
    });
    expect(client.updateSession).toHaveBeenCalledOnce();
    expect(await exchangeOttForSession(client, "tok")).toEqual({
      status: "skipped",
    });
    expect(claimOttFromLocation(new URL("https://app.test/")).ott).toBeNull();
  });

  it("stops retrying a spent token", async () => {
    const verify = vi.fn(async () => ({
      data: null,
      error: { message: "Invalid token" },
    }));
    const result = await exchangeOttForSessionWithRetry(
      clientWith(verify),
      "tok",
      { delayMs: 0 },
    );
    expect(result).toMatchObject({ status: "failed", spent: true });
    expect(verify).toHaveBeenCalledOnce();
  });

  it("retries a transient failure", async () => {
    const verify = vi
      .fn()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce({
        data: { session: { token: "s" } },
        error: null,
      });
    const result = await exchangeOttForSessionWithRetry(
      clientWith(verify),
      "tok",
      { delayMs: 0 },
    );
    expect(result).toEqual({ status: "success" });
    expect(verify).toHaveBeenCalledTimes(2);
  });
});

describe("isOttSpentFailure", () => {
  it("matches definitive server messages", () => {
    expect(isOttSpentFailure("Session expired")).toBe(true);
    expect(isOttSpentFailure("Failed to fetch")).toBe(false);
  });
});
