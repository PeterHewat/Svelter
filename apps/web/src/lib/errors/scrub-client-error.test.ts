import { describe, expect, it } from "vitest";

import {
  errorFingerprint,
  scrubErrorMessage,
  scrubRoute,
  scrubStack,
} from "./scrub-client-error";

describe("scrubErrorMessage", () => {
  it("masks quoted text, numbers, emails, URLs and ids", () => {
    const message = scrubErrorMessage(
      "TypeError: Cannot read 'revenue' of row 42 for jane@corp.com at https://x.test/a?q=secret id k57abc1234567890defgh and 3f2b1c9e-1234-4abc-8def-0123456789ab",
    );
    expect(message).toBe(
      "TypeError: Cannot read <q> of row <n> for <email> at <url> id <id> and <id>",
    );
    for (const leaked of ["revenue", "42", "jane", "secret", "k57abc"]) {
      expect(message).not.toContain(leaked);
    }
  });

  it("masks curly-quoted chat text and keeps one line", () => {
    expect(
      scrubErrorMessage("Error: plan failed for “show my salary”\nmore"),
    ).toBe("Error: plan failed for <q>");
  });

  it("caps the length", () => {
    expect(scrubErrorMessage(`Error: ${"a".repeat(500)}`)).toHaveLength(300);
  });
});

describe("scrubStack", () => {
  it("keeps frames as function and script path only", () => {
    const stack = [
      "TypeError: bad value 'Alice'",
      "    at renderChart (https://app.example.com/_app/immutable/chunks/chart.js?v=1:10:20)",
      "    at https://app.example.com/_app/immutable/entry/app.js:1:2",
      "loadRows@https://app.example.com/_app/immutable/chunks/rows.js:3:4",
      "    at blob:https://app.example.com/1234-5678:5:6",
    ].join("\n");
    expect(scrubStack(stack)).toBe(
      [
        "at renderChart (/_app/immutable/chunks/chart.js:10:20)",
        "at <anon> (/_app/immutable/entry/app.js:1:2)",
        "at loadRows (/_app/immutable/chunks/rows.js:3:4)",
        "at <anon> (<script>:5:6)",
      ].join("\n"),
    );
  });

  it("is empty without a stack and keeps at most 10 frames", () => {
    expect(scrubStack(undefined)).toBe("");
    const long = Array.from(
      { length: 20 },
      (_, index) => `    at f${index} (https://a.test/x.js:${index}:1)`,
    ).join("\n");
    expect(scrubStack(long).split("\n")).toHaveLength(10);
  });
});

describe("scrubRoute", () => {
  it("replaces ids and unknown segments", () => {
    expect(scrubRoute("/tasks/k57abc123")).toBe("/tasks/:id");
    expect(scrubRoute("/user?x=1#y")).toBe("/user");
    expect(scrubRoute("/login")).toBe("/login");
    expect(scrubRoute("/john-smith-salaries")).toBe("/:id");
    expect(scrubRoute("/")).toBe("/");
  });
});

describe("errorFingerprint", () => {
  it("is stable, 16 hex characters, and uses only the first frame", () => {
    const a = errorFingerprint(
      "TypeError: x",
      "at f (/a.js:1:1)\nat g (/b.js:2:2)",
    );
    const b = errorFingerprint(
      "TypeError: x",
      "at f (/a.js:1:1)\nat h (/c.js:3:3)",
    );
    expect(a).toMatch(/^[0-9a-f]{16}$/);
    expect(a).toBe(b);
    expect(errorFingerprint("TypeError: y", "at f (/a.js:1:1)")).not.toBe(a);
  });
});
