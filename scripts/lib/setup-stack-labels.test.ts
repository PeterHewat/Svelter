import { describe, expect, it } from "bun:test";

import { setupStackBadge } from "./setup-stack-labels";

describe("setupStackBadge", () => {
  it("labels development and production distinctly", () => {
    expect(setupStackBadge("development")).toContain("Development");
    expect(setupStackBadge("development")).toContain("staging");
    expect(setupStackBadge("production")).toContain("Production");
    expect(setupStackBadge("production")).toContain("release-*");
  });
});
