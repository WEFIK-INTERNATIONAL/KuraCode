/// <reference types="node" />
import { once } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { normalizeInvite } from "../src/pages/invite";
// @ts-expect-error plain JavaScript
import { serveSite } from "../../test-fixtures/serve-site.mjs";

const read = (file: string) => readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8");
const config = JSON.parse(read("packages/web/vercel.json"));

describe("the app's place on the site", () => {
  it("is known at every address the app has", () => {
    const app = config.rewrites.filter((r: { destination: string }) => r.destination === "/app").map((r: { source: string }) => r.source);
    expect(app.sort()).toEqual(["/auth/callback", "/device", "/join/:code", "/moved", "/s", "/s/:id"]);
    for (const part of ['"/app"', '"/auth/callback"', '"/device"', 'first === "join"', 'first === "s"']) expect(read("packages/web/src/App.tsx")).toContain(part);
  });

  it("opens offline there, and nowhere else instead of a page of the site", () => {
    const source = read("packages/web/src/sw.js");
    const app = new RegExp(/const APP = \/(.+)\/;/.exec(source)![1]);
    for (const path of ["/app", "/s", "/s/ABCD-EFGH-JKMN", "/join/ABCD-EFGH-JKMN", "/device", "/auth/callback"]) expect(app.test(path), path).toBe(true);
    for (const path of ["/", "/docs", "/support", "/security", "/download", "/asset-library", "/api/plans"]) expect(app.test(path), path).toBe(false);
    // Its file is under /app, so the browser has to be told that it may look after the rest.
    expect(config.headers.find((h: { source: string }) => h.source === "/app/sw.js").headers).toContainEqual({ key: "Service-Worker-Allowed", value: "/" });
  });

  it("runs only its own scripts and talks only to its own services", () => {
    const policy: string = config.headers.find((h: { source: string }) => h.source === "/(.*)").headers.find((h: { key: string }) => h.key === "Content-Security-Policy").value;
    const rules = Object.fromEntries(policy.split(";").map((r) => r.trim().split(/\s+(.*)/s)).map(([name, value]) => [name, value]));
    expect(rules["script-src"]).toBe("'self'");
    expect(rules["connect-src"]).toBe("'self' https://*.supabase.co wss://*.supabase.co");
    expect(rules["frame-ancestors"]).toBe("'none'");
    expect(rules["object-src"]).toBe("'none'");
  });
});

/** Asks a small site under this name. The answer is where it leads, or the name of the file it shows. */
async function answers(host: string | undefined, paths: string[]): Promise<string[]> {
  const folder = mkdtempSync(`${tmpdir()}/kura-site-`);
  mkdirSync(`${folder}/old-address`);
  for (const file of ["index.html", "sw.js", "favicon.ico", "old-address/index.html", "old-address/main.js"]) writeFileSync(`${folder}/${file}`, file);
  const server = serveSite(folder, { host }).listen(0, "localhost");
  await once(server, "listening");
  const base = `http://localhost:${(server.address() as AddressInfo).port}`;
  const found = await Promise.all(paths.map(async (path) => {
    const r = await fetch(base + path, { redirect: "manual" });
    return r.headers.has("location") ? `${r.status} ${r.headers.get("location")}` : r.text();
  }));
  server.close();
  return found;
}

describe("the addresses the app had before", () => {
  it.each(["app.genioussonu.me", "kuracode-web.vercel.app"])("%s lets people bring their library along and leads here for the rest", async (host) => {
    expect(await answers(host, ["/", "/old-address", "/old-address/main.js", "/sw.js", "/favicon.ico"])).toEqual(["307 /old-address", "old-address/index.html", "old-address/main.js", "sw.js", "favicon.ico"]);
    expect(await answers(host, ["/s/ABCD-EFGH-JKMN", "/device?code=ABCD-EFGH", "/auth/callback", "/docs/a/b"])).toEqual(
      ["/s/ABCD-EFGH-JKMN", "/device?code=ABCD-EFGH", "/auth/callback", "/docs/a/b"].map((path) => `308 https://kuracode.wefik.world${path}`)
    );
  });

  it("change nothing at the new one", async () => {
    expect(await answers(undefined, ["/", "/docs/a/b"])).toEqual(["index.html", "308 /docs"]);
  });

  it("give every page one address", async () => {
    expect(await answers(undefined, ["/index.html?a=1", "/docs.html", "/app/", "/old-address/index.html"])).toEqual(["308 /?a=1", "308 /docs", "308 /app", "308 /old-address"]);
  });
});

it("reads invite codes the way people retype them", () => {
  for (const typed of ["ABCD-EFGH-JKMN", "abcd-efgh-jkmn", "abcdefghjkmn", "ABCD%20EFGH%20JKMN", " abcd efgh jkmn "]) expect(normalizeInvite(typed)).toBe("ABCD-EFGH-JKMN");
  expect(normalizeInvite("ABC")).toBe("ABC");
  expect(normalizeInvite("%")).toBe("%");
});
