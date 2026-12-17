import type { GitHubRepo } from "./repo-identity";

export const CONVEX_DASHBOARD = "https://dashboard.convex.dev";
export const GOOGLE_CLOUD_CREDENTIALS =
  "https://console.cloud.google.com/apis/credentials";
export const RESEND_API_KEYS = "https://resend.com/api-keys";
export const RESEND_DOMAINS = "https://resend.com/domains";

export const CLOUDFLARE_DASHBOARD = "https://dash.cloudflare.com";
export const CLOUDFLARE_SIGN_UP = "https://dash.cloudflare.com/sign-up";
export const CLOUDFLARE_API_TOKENS =
  "https://dash.cloudflare.com/profile/api-tokens";

/**
 * Cloudflare Pages project dashboard URL.
 *
 * @param accountId - Cloudflare account ID
 * @param projectName - Pages project name
 */
export function cloudflarePagesProjectUrl(
  accountId: string,
  projectName: string,
): string {
  return `https://dash.cloudflare.com/${accountId}/pages/view/${projectName}`;
}

/**
 * Cloudflare DNS settings URL for a zone.
 *
 * @param apex - Apex domain
 */
export function cloudflareZoneDnsUrl(apex: string): string {
  return `https://dash.cloudflare.com/?to=/:account/${apex}/dns`;
}

/**
 * GitHub Actions secrets settings URL for a repository.
 *
 * @param github - Parsed GitHub repository
 */
export function githubSecretsUrl(github: GitHubRepo): string {
  return `https://github.com/${github.org}/${github.repo}/settings/secrets/actions`;
}

/**
 * GitHub Environments settings URL for a repository.
 *
 * @param github - Parsed GitHub repository
 */
export function githubEnvironmentsUrl(github: GitHubRepo): string {
  return `https://github.com/${github.org}/${github.repo}/settings/environments`;
}

/**
 * GitHub branch protection / rulesets settings URL for a repository.
 *
 * @param github - Parsed GitHub repository
 */
export function githubBranchProtectionUrl(github: GitHubRepo): string {
  return `https://github.com/${github.org}/${github.repo}/settings/branches`;
}

/**
 * GitHub repository rulesets settings URL.
 *
 * @param github - Parsed GitHub repository
 */
export function githubRulesetsUrl(github: GitHubRepo): string {
  return `https://github.com/${github.org}/${github.repo}/settings/rules`;
}
