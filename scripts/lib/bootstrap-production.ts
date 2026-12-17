/* eslint-disable no-console -- CLI wizard */
import {
  deriveProductionHostnames,
  pagesProductionHostname,
} from "../../packages/config/hostnames";
import { hasApexDomain } from "../../packages/config/validate-domain";
import { resolveGitHubRepo } from "./apply-identity";
import { syncBetterAuthEnv } from "./better-auth-setup";
import { trySyncApexDnsToCloudflare } from "./cloudflare-apex-dns";
import { cloudflareProductionBlockedDnsSteps } from "./cloudflare-manual-steps";
import { mintConvexDeployKey } from "./convex-deploy-key";
import { getConvexEnvVar } from "./convex-env";
import { isConvexLinked } from "./convex-link";
import { readConvexUrlFromRootEnv, resolveProdConvexUrl } from "./convex-url";
import { normalizeEnvPaste } from "./env-paste";
import {
  ensureGhProductionEnvironment,
  getGhTokenScopes,
  ghSecretSetEnv,
  hasGhActionsScopes,
  isGhAuthenticated,
  refreshGhActionsScopes,
} from "./gh-secrets";
import { printManualAction, requireManualAction } from "./manual-action";
import {
  CONVEX_DASHBOARD,
  githubEnvironmentsUrl,
  RESEND_DOMAINS,
} from "./platform-urls";
import { maskSecret, promptConfirm, promptLine } from "./prompt";
import { canAutomateGh, type SetupCliContext } from "./setup-cli";
import {
  markProductionGithubSecretsSynced,
  readSetupConfig,
  type SetupConfig,
} from "./setup-config";
import { logSetupStackSection } from "./setup-stack-labels";
import { syncAnonymousAuthEnv } from "./sync-anon-auth";

export type BootstrapProductionOptions = {
  cliContext?: SetupCliContext;
  /** Skip confirmation prompts; proceed when prerequisites are met. */
  autoConfirm?: boolean;
};

export type BootstrapProductionResult =
  "synced" | "partial" | "skipped" | "failed";

/**
 * Production web origin: the apex when one is set, otherwise the web Pages
 * project's `*.pages.dev` hostname.
 *
 * @param setup - Persisted setup config
 * @returns Origin such as `https://example.com`, or null without a web project
 */
export function productionSiteUrl(setup: SetupConfig): string | null {
  if (hasApexDomain(setup.apexDomain)) {
    return `https://${deriveProductionHostnames(setup.apexDomain!).webProduction}`;
  }
  const webProject = setup.cloudflare?.projectNameWeb;
  return webProject ? `https://${pagesProductionHostname(webProject)}` : null;
}

/**
 * Configures GitHub `production` environment secrets for `release-*` deploys.
 *
 * @param root - Repository root
 * @param setup - Persisted setup config
 * @param options - Optional CLI context from earlier setup steps
 */
export async function bootstrapProduction(
  root: string,
  setup: SetupConfig,
  options?: BootstrapProductionOptions,
): Promise<BootstrapProductionResult> {
  setup = readSetupConfig(root) ?? setup;
  const github = resolveGitHubRepo(root);
  const hasApex = hasApexDomain(setup.apexDomain);
  const firstSync = !setup.github?.syncedSecrets?.production;
  const webProject = setup.cloudflare?.projectNameWeb;

  if (!firstSync) {
    logSetupStackSection(
      "production",
      "Production (release-* tags)",
      "Skip — GitHub production environment secrets already synced",
    );
    console.log("✓ Production GitHub secrets already synced — skip");
    const prodAnonJwks = await getConvexEnvVar(root, "ANON_AUTH_JWKS", true);
    const prodAuthSecret = await getConvexEnvVar(
      root,
      "BETTER_AUTH_SECRET",
      true,
    );
    if (!prodAnonJwks || !prodAuthSecret) {
      console.log(
        "○ Production sign-in (BETTER_AUTH_SECRET / ANON_AUTH_*) not set — clear `github.syncedSecrets.production` in .svelter/setup.json and re-run setup",
      );
    }
    if (hasApex) {
      await trySyncApexDnsToCloudflare(root, setup);
    }
    return "skipped";
  }

  logSetupStackSection(
    "production",
    "Production (release-* tags)",
    "GitHub `production` environment — Convex prod · Better Auth · release Pages deploy",
  );
  if (!hasApex) {
    console.log(
      "  No apex — production sign-in runs on `{slug}-*.pages.dev` until you add one.",
    );
  }
  console.log(`  Convex dashboard: ${CONVEX_DASHBOARD}`);
  if (github) {
    console.log(`  GitHub environment: ${githubEnvironmentsUrl(github)}`);
  }

  if (!github) {
    requireManualAction(
      "Add a GitHub remote",
      ["Re-run setup after adding `origin`"],
      options,
    );
    return "failed";
  }

  const ghReady = options?.cliContext
    ? canAutomateGh(options.cliContext)
    : await isGhAuthenticated();
  if (!ghReady) {
    requireManualAction(
      "Authenticate GitHub CLI",
      ["Run `gh auth login`"],
      options,
    );
    return "failed";
  }

  if (!isConvexLinked(root)) {
    requireManualAction(
      "Link Convex first",
      [`Convex dashboard: ${CONVEX_DASHBOARD}`],
      options,
    );
    return "failed";
  }

  if (!hasGhActionsScopes(await getGhTokenScopes(root))) {
    if (options?.autoConfirm) {
      await refreshGhActionsScopes(root);
    } else {
      const refreshScopes = await promptConfirm(
        "Grant repo + workflow scopes via `gh auth refresh`?",
        { defaultYes: true },
      );
      if (refreshScopes) {
        await refreshGhActionsScopes(root);
      }
    }
  }

  let productionEnv = await ensureGhProductionEnvironment(root, github);
  if (!productionEnv.ok && productionEnv.needsScopeRefresh) {
    if (options?.autoConfirm) {
      if (await refreshGhActionsScopes(root)) {
        productionEnv = await ensureGhProductionEnvironment(root, github);
      }
    } else {
      const refreshScopes = await promptConfirm(
        "Grant repo + workflow scopes via `gh auth refresh`?",
        { defaultYes: true },
      );
      if (refreshScopes && (await refreshGhActionsScopes(root))) {
        productionEnv = await ensureGhProductionEnvironment(root, github);
      }
    }
  }

  if (!productionEnv.ok) {
    requireManualAction(
      "Create the GitHub production environment",
      [
        productionEnv.message,
        `GitHub → Settings → Environments: ${githubEnvironmentsUrl(github)}`,
      ],
      options,
    );
    return "failed";
  }
  console.log("✓ GitHub production environment ready");

  if (hasApex && !setup.cloudflare?.synced) {
    requireManualAction(
      "Complete Cloudflare Pages setup first",
      [
        "Finish the Cloudflare Pages step (projects, zone, DNS) before production secrets",
        "Re-run `bun run setup` and confirm Cloudflare setup",
      ],
      options,
    );
  }

  if (hasApex && setup.cloudflare?.synced && !setup.cloudflare.dnsConfigured) {
    requireManualAction(
      "Finish the Cloudflare Pages step before production",
      cloudflareProductionBlockedDnsSteps(setup.apexDomain!),
      options,
    );
  }

  const referenceConvexUrl = readConvexUrlFromRootEnv(root);

  const deployKeyResult = await mintConvexDeployKey(
    root,
    "github-prod",
    "prod",
  );
  if (!deployKeyResult) {
    requireManualAction(
      "Create a Convex Production deploy key",
      [
        `Convex dashboard: ${CONVEX_DASHBOARD}`,
        "Production → Settings → Deploy keys",
        "Or ensure `bunx convex login` is active (dev CONVEX_DEPLOY_KEY in `.env.local` blocks minting via CLI)",
      ],
      options,
    );
    return "failed";
  }

  const deployKey = deployKeyResult.key;
  console.log(`✓ Production deploy key ${maskSecret(deployKey)}`);

  let convexUrl =
    resolveProdConvexUrl(deployKey, undefined, referenceConvexUrl) ?? "";
  if (convexUrl) {
    console.log(`✓ Convex production URL → ${convexUrl}`);
  } else {
    printManualAction("Copy Convex Production deployment URL", [
      `Open ${CONVEX_DASHBOARD}`,
      "Switch deployment to **Production** (top bar)",
      "Go to **Settings** → copy the deployment URL (`https://….convex.cloud`)",
    ]);
    while (!convexUrl) {
      const raw = await promptLine("Production PUBLIC_CONVEX_URL", {
        required: true,
      });
      convexUrl = normalizeEnvPaste("PUBLIC_CONVEX_URL", raw);
      if (
        !convexUrl.startsWith("https://") ||
        !convexUrl.includes(".convex.cloud")
      ) {
        console.log("  Expected https://….convex.cloud");
        convexUrl = "";
      }
    }
  }

  if (!setup.cloudflare?.synced && !hasApex) {
    console.log(
      "○ Cloudflare Pages secrets sync in the Cloudflare step — complete that first",
    );
  }

  await syncAnonymousAuthEnv(root, { prod: true, convexCloudUrl: convexUrl });

  const siteUrl = productionSiteUrl(setup);
  let authMissing: string[] = [];
  let googleClientId: string | null = null;
  if (siteUrl) {
    console.log(`\nBetter Auth (Production) — site ${siteUrl}`);
    const auth = await syncBetterAuthEnv(root, {
      stack: "production",
      convexUrl,
      siteUrl,
      productName: setup.productName,
      apexDomain: setup.apexDomain,
      pagesWebProject: webProject,
      interactive: !options?.autoConfirm && Boolean(process.stdin.isTTY),
    });
    authMissing = auth.missing;
    googleClientId = auth.googleClientId;
  } else {
    authMissing = ["SITE_URL"];
    console.log(
      "○ Better Auth on Convex prod deferred — finish the Cloudflare Pages step so the production site URL is known",
    );
  }

  if (hasApex) {
    await trySyncApexDnsToCloudflare(root, setup);
  }

  const secrets: Array<[string, string]> = [
    ["CONVEX_DEPLOY_KEY", deployKey],
    ["PUBLIC_CONVEX_URL", convexUrl],
  ];
  if (googleClientId) {
    secrets.push(["PUBLIC_GOOGLE_CLIENT_ID", googleClientId]);
  }

  let okCount = 0;
  for (const [name, value] of secrets) {
    const ok = await ghSecretSetEnv(root, "production", name, value);
    console.log(
      ok ? `✓ production / ${name}` : `○ Failed production / ${name}`,
    );
    if (ok) {
      okCount += 1;
    }
  }

  if (okCount < secrets.length) {
    return "failed";
  }
  if (authMissing.length > 0) {
    printManualAction("Finish production sign-in", [
      `Missing on Convex Production: ${authMissing.join(", ")}`,
      authMissing.includes("RESEND_API_KEY")
        ? `Verify a sending domain at ${RESEND_DOMAINS}, then re-run \`bun run setup\``
        : "Re-run `bun run setup`",
    ]);
    return "partial";
  }
  markProductionGithubSecretsSynced(root);
  return "synced";
}
