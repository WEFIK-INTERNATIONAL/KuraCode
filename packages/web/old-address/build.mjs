#!/usr/bin/env node
/**
 * Puts the page for the old addresses into the site: public/old-address, and public/sw.js, which takes the place
 * of the app's old worker. packages/home runs this before it builds; vercel.json next to it says who gets to see it.
 */
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const site = process.env.KURA_OUT ?? here("../../home/public");
const out = `${site}/old-address`;
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await build({
  entryPoints: [here("main.ts"), here("style.css")], outdir: out, external: ["*.woff2"], bundle: true, minify: true, format: "esm", target: "es2022",
  define: { NEW_ADDRESS: JSON.stringify(process.env.KURA_TEST_APP ?? "https://kuracode.wefik.world"), OLD_ADDRESS: JSON.stringify(process.env.KURA_TEST_OLD ?? "https://app.genioussonu.me") }, logLevel: "warning",
});
copyFileSync(here("index.html"), `${out}/index.html`);
copyFileSync(here("sw.js"), `${site}/sw.js`);
copyFileSync(here("../../home/public/favicon.svg"), `${out}/favicon.svg`);
copyFileSync(createRequire(here("../../home/package.json")).resolve("@fontsource-variable/hubot-sans/files/hubot-sans-latin-wdth-normal.woff2"), `${out}/hubot-sans.woff2`);
copyFileSync(here("../../home/src/assets/fonts/kura-digits.woff2"), `${out}/kura-digits.woff2`);
