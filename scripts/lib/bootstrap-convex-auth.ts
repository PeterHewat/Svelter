/* eslint-disable no-console -- CLI wizard */
import {
  DEV_SITE_URL,
  syncBetterAuthEnv,
  syncE2EAuthEnv,
  WEB_ENV_FILE,
} from "./better-auth-setup";
import { ensureConvexNodeModulesHoisted } from "./convex-node-modules";
import { readConvexUrlFromRootEnv } from "./convex-url";
import { readEnvFile, upsertEnvKey } from "./env-file";
import {
  ensureConvexLinkedInteractive,
  pushConvexDevOnce,
} from "./link-convex";
import { requireManualAction } from "./manual-action";
import { CONVEX_DASHBOARD } from "./platform-urls";
import { productNameToSlug } from "./repo-identity";
import type { SetupCliContext } from "./setup-cli";
import type { SetupConfig } from "./setup-config";
import { logSetupStackSection } from "./setup-stack-labels";
import { syncAnonymousAuthEnv } from "./sync-anon-auth";

/**
 * Links Convex and configures sign-in on the dev deployment: Better Auth
 * (secret, site URL, optional Resend and Google), anonymous guests, and the
 * Playwright E2E account. Pushes functions again when variables changed.
 *
 * @param root - Repository root
 * @param setup - Persisted setup config
 * @param interactive - Whether stdin is a TTY
 * @param cliContext - Optional CLI auth context
 */
export async function bootstrapConvexAuth(
  root: string,
  setup: SetupConfig,
  interactive: boolean,
  cliContext?: SetupCliContext,
): Promise<void> {
  logSetupStackSection(
    "development",
    "Convex + Better Auth",
    "Convex dev deployment · Better Auth on Convex · apps/web/.env.local",
  );

  const { linked, pushDeferred } = await ensureConvexLinkedInteractive(root, {
    convexAuthenticated: cliContext?.convex.authenticated,
    projectName: setup.productName,
    projectSlug: productNameToSlug(setup.productName),
  });

  if (!linked) {
    requireManualAction("Link Convex", [
      "Run: bun run dev:convex",
      `Dashboard: ${CONVEX_DASHBOARD}`,
      "Re-run `bun run setup` after Convex is linked",
    ]);
    return;
  }

  if (!(await ensureConvexNodeModulesHoisted(root))) {
    requireManualAction("Re-hoist convex/node_modules", [
      "Run from repo root: rm -rf convex/node_modules && bun install",
      "Then: bun run dev:convex",
      "Re-run `bun run setup`",
    ]);
    return;
  }

  const convexUrl = readConvexUrlFromRootEnv(root);
  if (!convexUrl) {
    requireManualAction("Sync the Convex URL", [
      "Run `bun run dev:convex` once so `.env.local` has the deployment URL",
      "Re-run `bun run setup`",
    ]);
    return;
  }

  const auth = await syncBetterAuthEnv(root, {
    stack: "development",
    convexUrl,
    siteUrl: DEV_SITE_URL,
    productName: setup.productName,
    apexDomain: setup.apexDomain,
    pagesWebProject: setup.cloudflare?.projectNameWeb,
    interactive,
  });
  if (auth.googleClientId) {
    const webEnv = readEnvFile(root, WEB_ENV_FILE);
    if (webEnv.PUBLIC_GOOGLE_CLIENT_ID?.trim() !== auth.googleClientId) {
      upsertEnvKey(
        root,
        WEB_ENV_FILE,
        "PUBLIC_GOOGLE_CLIENT_ID",
        auth.googleClientId,
      );
      console.log(`✓ ${WEB_ENV_FILE}: PUBLIC_GOOGLE_CLIENT_ID`);
    }
  }
  const e2eChanged = await syncE2EAuthEnv(root, setup.apexDomain);
  const anonSync = await syncAnonymousAuthEnv(root);

  if (auth.changed || e2eChanged || anonSync.changed || pushDeferred) {
    await pushConvexDevOnce(root);
  } else {
    console.log("✓ Convex auth already configured — skip push");
  }
}
