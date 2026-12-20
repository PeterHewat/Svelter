import { resolve } from "node:path";

import {
  createRepoAliases,
  dedupeWebVite,
  marketingAliasKeys,
} from "@repo/config/aliases";
import {
  MARKETING_DEV_PORT,
  MARKETING_PREVIEW_PORT,
} from "@repo/config/dev-ports";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { buildSync } from "esbuild";
import { defineConfig, type Plugin } from "vite";

import { marketingBuildConstants } from "./build-constants.ts";
import { kitConfig } from "./kit.config.ts";

function bundleMarketingInit(): void {
  buildSync({
    entryPoints: [resolve("src/init/main.ts")],
    outfile: resolve("static/init.js"),
    bundle: true,
    format: "iife",
    target: "es2018",
    legalComments: "none",
    banner: {
      js: "/** Bundled from src/init/ — edit modules there, then run `bun run build:init`. */",
    },
  });
}

function marketingInitPlugin(): Plugin {
  const initGlob = /[/\\]src[/\\]init[/\\]/;
  return {
    name: "marketing-init",
    buildStart() {
      bundleMarketingInit();
    },
    configureServer(server) {
      server.watcher.add("src/init");
      server.watcher.on("change", (file) => {
        if (initGlob.test(file)) {
          bundleMarketingInit();
        }
      });
    },
  };
}

const buildConstants = marketingBuildConstants(process.env);

export default defineConfig({
  envPrefix: ["PUBLIC_"],
  define: Object.fromEntries(
    Object.entries(buildConstants).map(([name, value]) => [
      name,
      JSON.stringify(value),
    ]),
  ),
  plugins: [marketingInitPlugin(), tailwindcss(), sveltekit(kitConfig)],
  resolve: {
    alias: createRepoAliases([...marketingAliasKeys]),
    dedupe: [...dedupeWebVite],
  },
  server: {
    port: MARKETING_DEV_PORT,
    fs: {
      allow: ["../.."],
    },
  },
  preview: {
    port: MARKETING_PREVIEW_PORT,
  },
});
