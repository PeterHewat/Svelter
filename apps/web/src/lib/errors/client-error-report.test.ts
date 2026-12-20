import { afterEach, describe, expect, it, vi } from "vitest";

import {
  buildClientErrorReport,
  installClientErrorReporting,
  MAX_REPORTS_PER_SESSION,
} from "./client-error-report";

describe("buildClientErrorReport", () => {
  it("scrubs the error, route and stack", () => {
    const error = new TypeError("Cannot read 'salary' of undefined");
    error.stack =
      "TypeError: Cannot read 'salary' of undefined\n    at f (https://a.test/_app/x.js:1:2)";
    const report = buildClientErrorReport(error, "", "/tasks/k57abc", "abc123");
    expect(report).toEqual({
      fingerprint: expect.stringMatching(/^[0-9a-f]{16}$/),
      message: "TypeError: Cannot read <q> of undefined",
      stack: "at f (/_app/x.js:1:2)",
      route: "/tasks/:id",
      release: "abc123",
    });
  });

  it("skips extension errors and browser noise", () => {
    const fromExtension = new Error("boom");
    fromExtension.stack = "Error: boom\n    at chrome-extension://abc/x.js:1:1";
    expect(buildClientErrorReport(fromExtension, "", "/", "r")).toBeNull();
    expect(
      buildClientErrorReport(
        undefined,
        "ResizeObserver loop limit exceeded",
        "/",
        "r",
      ),
    ).toBeNull();
    expect(buildClientErrorReport(null, "Script error.", "/", "r")).toBeNull();
  });
});

describe("installClientErrorReporting", () => {
  let uninstall: (() => void) | undefined;
  afterEach(() => uninstall?.());

  it("sends each distinct error once and stops after the session cap", () => {
    const send = vi.fn(async () => null);
    uninstall = installClientErrorReporting({ send, release: "r" });
    const fire = (message: string) =>
      window.dispatchEvent(
        new ErrorEvent("error", { error: new Error(message), message }),
      );

    fire("same");
    fire("same");
    expect(send).toHaveBeenCalledTimes(1);

    for (const word of ["a", "b", "c", "d", "e", "f"]) fire(`other ${word}`);
    expect(send).toHaveBeenCalledTimes(MAX_REPORTS_PER_SESSION);
  });

  it("swallows send failures", async () => {
    const send = vi.fn(async () => {
      throw new Error("offline");
    });
    uninstall = installClientErrorReporting({ send, release: "r" });
    window.dispatchEvent(
      new ErrorEvent("error", { error: new Error("x"), message: "x" }),
    );
    await Promise.resolve();
    expect(send).toHaveBeenCalledTimes(1);
  });
});
