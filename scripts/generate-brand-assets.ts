#!/usr/bin/env bun
/* eslint-disable no-console -- CLI output */
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Render `packages/config/brand/logo.svg` into the favicon and logo files each
 * app serves from `static/`. Run after replacing the logo: `bun run generate:brand`.
 */
import { Resvg } from "@resvg/resvg-js";
import pngToIco from "png-to-ico";

const root = resolve(import.meta.dir, "..");
const logoSvgPath = resolve(root, "packages/config/brand/logo.svg");
const staticDirs = [
  resolve(root, "apps/web/static"),
  resolve(root, "apps/marketing/static"),
];

/** Square PNG sizes written next to `favicon.svg`. */
const PNG_ASSETS = {
  "logo.png": 64,
  "apple-touch-icon.png": 180,
} as const;

/** Sizes bundled into `favicon.ico` for browsers without SVG favicon support. */
const ICO_SIZES = [16, 32, 48] as const;

/**
 * Render the logo onto a transparent square canvas, centered and scaled to fit.
 *
 * @param svg - Logo SVG source
 * @param size - Output width and height in pixels
 * @returns PNG bytes
 */
function renderSquarePng(svg: string, size: number): Buffer {
  const resvg = new Resvg(svg, { fitTo: { mode: "zoom", value: 1 } });
  const { width, height } = resvg;
  const scale = size / Math.max(width, height);
  const wrapped = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><image width="${width * scale}" height="${height * scale}" x="${(size - width * scale) / 2}" y="${(size - height * scale) / 2}" href="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}"/></svg>`;
  return Buffer.from(new Resvg(wrapped).render().asPng());
}

const svg = readFileSync(logoSvgPath, "utf8");
const outputs = new Map<string, Buffer>();
for (const [name, size] of Object.entries(PNG_ASSETS)) {
  outputs.set(name, renderSquarePng(svg, size));
}
outputs.set(
  "favicon.ico",
  await pngToIco(ICO_SIZES.map((size) => renderSquarePng(svg, size))),
);

for (const dir of staticDirs) {
  copyFileSync(logoSvgPath, resolve(dir, "favicon.svg"));
  for (const [name, data] of outputs) {
    writeFileSync(resolve(dir, name), data);
  }
}

console.log(
  `✓ favicon.svg, favicon.ico (${ICO_SIZES.join("/")}px), ${Object.entries(
    PNG_ASSETS,
  )
    .map(([name, size]) => `${name} (${size}px)`)
    .join(", ")} → apps/web/static, apps/marketing/static`,
);
