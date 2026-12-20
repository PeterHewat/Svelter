/**
 * `bun test` preload (see `bunfig.toml`): defines the globals that Vite inlines
 * at build time, so modules that read them can be imported in tests.
 */
import { marketingBuildConstants } from "./build-constants.ts";

Object.assign(globalThis, marketingBuildConstants(process.env));
