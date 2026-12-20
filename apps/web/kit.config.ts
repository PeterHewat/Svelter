import adapter from "@sveltejs/adapter-static";
import type { Config } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** SvelteKit configuration shared by Vite builds and type generation. */
export const kitConfig: Config = {
  preprocess: vitePreprocess(),
  adapter: adapter({
    pages: "build",
    assets: "build",
    fallback: "index.html",
    strict: false,
  }),
  // `$app/env` `version`: the commit in CI, so error reports name the release.
  version: {
    name: process.env.GITHUB_SHA?.slice(0, 12) || Date.now().toString(),
  },
};
