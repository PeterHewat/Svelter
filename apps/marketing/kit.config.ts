import { marketingDevOrigin } from "@repo/config/dev-ports";
import { bakedApexMarketingOrigin } from "@repo/config/validate-domain";
import adapter from "@sveltejs/adapter-static";
import type { Config } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** SvelteKit configuration shared by Vite builds, type generation, and Vitest. */
export const kitConfig: Config = {
  preprocess: vitePreprocess(),
  adapter: adapter({ pages: "build", assets: "build", strict: true }),
  prerender: { entries: ["*", "/sitemap.xml"] },
  paths: {
    // Apex release only — canonical / hreflang for production SEO.
    origin:
      bakedApexMarketingOrigin(process.env.APEX_DOMAIN?.trim()) ??
      marketingDevOrigin,
  },
};
