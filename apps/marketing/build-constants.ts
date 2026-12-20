import { execSync } from "node:child_process";

import { resolveGithubRepoUrl } from "@repo/config/github-repo";
import {
  bakedApexMarketingOrigin,
  bakedApexProductOrigin,
} from "@repo/config/validate-domain";

/** Globals the marketing build bakes in (declared in `src/*.d.ts`). */
export type MarketingBuildConstants = {
  __GITHUB_REPO_URL__: string;
  __BAKED_PRODUCT_APP_ORIGIN__: string | null;
  __BAKED_MARKETING_SITE_ORIGIN__: string | null;
};

function readGitRemoteUrl(): string | undefined {
  try {
    return execSync("git remote get-url origin", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return undefined;
  }
}

/**
 * Resolves the build-time globals for the marketing site. Vite inlines them
 * with `define`; the `bun test` preload assigns them to `globalThis`.
 *
 * @param env - Environment to read `PUBLIC_GITHUB_REPO_URL`, `GITHUB_REPOSITORY` and `APEX_DOMAIN` from
 * @returns One value per global
 * @example
 * const { __GITHUB_REPO_URL__ } = marketingBuildConstants(process.env);
 */
export function marketingBuildConstants(
  env: Record<string, string | undefined>,
): MarketingBuildConstants {
  const apexDomain = env.APEX_DOMAIN?.trim() || null;
  return {
    __GITHUB_REPO_URL__: resolveGithubRepoUrl({
      publicGithubRepoUrl: env.PUBLIC_GITHUB_REPO_URL,
      githubRepository: env.GITHUB_REPOSITORY,
      gitRemoteUrl: readGitRemoteUrl(),
    }),
    __BAKED_PRODUCT_APP_ORIGIN__: bakedApexProductOrigin(apexDomain),
    __BAKED_MARKETING_SITE_ORIGIN__: bakedApexMarketingOrigin(apexDomain),
  };
}
