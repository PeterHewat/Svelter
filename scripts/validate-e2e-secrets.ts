#!/usr/bin/env bun
/* eslint-disable no-console -- CI resolver writes GitHub Actions output */
/**
 * Resolves web Playwright E2E mode for CI (`ui_only` vs full tasks suite).
 */
import { getTasksE2EConfigIssues } from "../apps/web/tests/helpers/e2e-auth-config.ts";

const requireFull = process.env.REQUIRE_FULL_WEB_E2E === "true";

const issues = getTasksE2EConfigIssues();
if (issues.length > 0) {
  const message = `Web E2E secrets incomplete: ${issues.join("; ")}. Set repository secrets via \`bun run setup\` (docs/ci-cd.md#repository-secrets).`;
  if (requireFull) {
    console.error(`::error::${message}`);
    process.exit(1);
  }
  console.log("ui_only=true");
  console.error(
    `::notice::${message} Running UI-only Playwright (home, routing, accessibility).`,
  );
  process.exit(0);
}

console.log("ui_only=false");
