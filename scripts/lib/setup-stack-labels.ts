/* eslint-disable no-console -- CLI output */
import type { SetupConfig } from "./setup-config";
import { assessSetupFollowUps } from "./setup-pipeline-status";

export type SetupStack = "development" | "production";

/**
 * Short badge text for which runtime tier a setup step configures.
 *
 * @param stack - Development (local/staging) or Production (release-*)
 */
export function setupStackBadge(stack: SetupStack): string {
  return stack === "development"
    ? "Development — local dev, PR CI, merge-to-main staging"
    : "Production — release-* tags only (not staging)";
}

/**
 * Prints a setup section header with an explicit stack badge.
 *
 * @param stack - Which tier this step configures
 * @param title - Section title
 * @param detail - Optional one-line context
 */
export function logSetupStackSection(
  stack: SetupStack,
  title: string,
  detail?: string,
): void {
  console.log(`\n▸ ${title}`);
  console.log(`  Stack: ${setupStackBadge(stack)}`);
  if (detail) {
    console.log(`  ${detail}`);
  }
}

export type SetupStackSummaryInput = {
  hasApex: boolean;
  productionSecretsSynced: boolean;
  cloudflareDnsConfigured: boolean;
  cloudflareSynced: boolean;
};

/**
 * Prints what is ready for Development vs Production after setup finishes or pauses.
 *
 * @param input - Flags from `.svelter/setup.json` after bootstrap steps
 */
export function printSetupStackSummary(input: SetupStackSummaryInput): void {
  console.log("\nSetup stack summary");
  console.log(
    "  Development — Convex dev + Better Auth in apps/web/.env.local; repo GitHub secrets for PR CI and staging",
  );

  if (input.productionSecretsSynced) {
    console.log(
      "  Production — GitHub `production` environment has Convex prod URL and deploy key; Better Auth set on Convex prod",
    );
    if (
      input.hasApex &&
      input.cloudflareSynced &&
      input.cloudflareDnsConfigured
    ) {
      console.log(
        "  Production hosting — Cloudflare Pages + apex DNS configured for release deploys",
      );
    } else if (input.hasApex && input.cloudflareSynced) {
      console.log(
        "  Production hosting — Pages projects exist; finish registrar nameservers and re-run setup",
      );
    } else if (input.cloudflareSynced) {
      console.log(
        "  Production hosting — Pages on *.pages.dev; add an apex in setup for custom domains",
      );
    }
    return;
  }

  console.log(
    "  Production — incomplete (setup paused, or Better Auth / Cloudflare step not finished); re-run `bun run setup`",
  );
  console.log(
    "  Release sign-in needs Better Auth (and Resend) on Convex prod — staging on main uses the dev deployment",
  );
}

/**
 * Prints optional follow-ups that were skipped or deferred during setup.
 *
 * @param config - Persisted setup config (`.svelter/setup.json`)
 */
export function printSetupFollowUps(config: SetupConfig | null): void {
  const followUps = assessSetupFollowUps(config);
  if (followUps.length === 0) {
    return;
  }

  console.log("\n── Follow-ups ──");
  for (const followUp of followUps) {
    console.log(`○ ${followUp.summary}`);
    for (const step of followUp.steps) {
      console.log(`  • ${step}`);
    }
  }
}
