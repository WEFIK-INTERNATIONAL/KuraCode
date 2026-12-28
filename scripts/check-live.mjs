#!/usr/bin/env node
/**
 * Is what people get in order? Asks the live site for every address it has, the server behind it, and whether signing
 * in leads back to it. Says what is missing. Both have to run the version of this folder.
 * `pnpm check:live <address>` asks only the site, somewhere else.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const SITE = "https://kuracode.wefik.world";
const SUPABASE = "https://iirewsgozaaznncczqba.supabase.co";
const base = process.argv[2] ?? SITE;
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const vercel = read("../packages/web/vercel.json");
const { version } = read("../package.json");
const WAIT = "After a push to main Vercel needs a few minutes. If it stays like this, look at the deployment there";
let good = 0;
const bad = [];
const check = (what, ok, got = "") => (ok ? good++ : bad.push(`${what}${got ? `: ${got}` : ""}`));
const ask = (url, init) => fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20_000), ...init }).catch((err) => new Response(null, { status: 599, statusText: err.cause?.code ?? err.message }));
const get = (path, init) => ask(base + path, init);
const answer = (r) => (r.status === 599 ? r.statusText : `HTTP ${r.status}`);
const all = (list, run) => Promise.all(list.map((x) => run(x).catch((err) => check(String(x), false, err.cause?.code ?? err.message))));
const header = (r, name) => r.headers.get(name) ?? "";

async function signInAndServer() {
  // Supabase says where it would send people back to, also when a sign-in is cancelled before it starts.
  const step = async (url) => new URL(header(await ask(url), "location"));
  const provider = await step(`${SUPABASE}/auth/v1/authorize?provider=github&redirect_to=${encodeURIComponent(`${SITE}/auth/callback`)}`);
  const back = await step(`${SUPABASE}/auth/v1/callback?error=access_denied&error_description=check&state=${encodeURIComponent(provider.searchParams.get("state") ?? "")}`);
  check("Supabase sends people back here after signing in (docs/setup/04-supabase.md)", back.href.startsWith(`${SITE}/auth/callback`), `it sends them to ${back.origin}${back.pathname}`);

  const ready = await ask("https://api-kuracode.wefik.world/readyz");
  const server = await ready.json().catch(() => ({}));
  check("the server is ready (https://api-kuracode.wefik.world/readyz)", ready.ok && server.schema?.status === "current", ready.ok ? `its database is ${server.schema?.status}` : answer(ready));
  if (ready.ok) check(`the server runs ${version}`, server.version === version, `it runs ${server.version}. ${WAIT}`);
}

async function site() {
  const first = await get("/");
  if (first.status !== 200) return check(`${base} opens`, false, answer(first));
  const shown = /Version (\d+\.\d+\.\d+)/.exec(await first.text())?.[1];
  if (shown !== version) return check(`${base} runs ${version}`, false, `it runs ${shown ?? "something else"}. ${WAIT}`);
  await all(["/", "/download", "/docs", "/pricing", "/changelog", "/compare", "/demo", "/support", "/privacy", "/permissions", "/security", "/terms", "/about", "/asset-library"], async (path) => {
    const r = await get(path), html = await r.text();
    check(path, r.status === 200 && html.includes("<h1") && !html.includes("/app/assets/"), `HTTP ${r.status}`);
    check(`${path} has the content policy`, /script-src 'self';/.test(header(r, "content-security-policy")) && header(r, "x-frame-options") === "DENY");
  });
  await all(["/app", "/s", "/s/ABCD-EFGH-JKMN", "/join/ABCD-EFGH-JKMN", "/device?code=ABCD-EFGH", "/auth/callback"], async (path) => {
    const r = await get(path);
    check(`${path} opens the app`, r.status === 200 && (await r.text()).includes('src="/app/assets/index-'), `HTTP ${r.status}`);
    if (path.startsWith("/s/")) check(`${path} stays out of search engines`, header(r, "x-robots-tag").includes("noindex") && header(r, "referrer-policy") === "no-referrer");
  });
  const moves = vercel.redirects.filter((r) => !r.has && !r.source.includes(":")).map((r) => [r.source, r.destination]);
  await all([...moves, ["/docs/a/b", "/docs"], ["/pricing.html", "/pricing"], ["/index.html", "/"], ["/app/", "/app"]], async ([path, to]) => {
    const r = await get(path);
    check(`${path} leads to ${to}`, r.status === 308 && new URL(header(r, "location"), base).pathname === to, `HTTP ${r.status} ${header(r, "location")}`);
  });

  const [home, app] = await Promise.all(["/", "/app"].map(async (p) => (await get(p)).text()));
  const files = [...home.matchAll(/(?:href|src)="(\/_astro\/[^"]+)"/g), ...app.matchAll(/(?:href|src)="(\/app\/[^"]+)"/g)].map((m) => m[1]);
  await all([...new Set(files)], async (path) => check(`${path} is there and may be kept`, (await get(path)).ok && header(await get(path), "cache-control").includes("immutable")));
  const worker = await get("/app/sw.js");
  check("the service worker", worker.ok && header(worker, "service-worker-allowed") === "/" && header(worker, "cache-control").includes("no-cache"), `HTTP ${worker.status}`);
  await all([["/robots.txt", "text/plain"], ["/sitemap.xml", "xml"], ["/site.webmanifest", "json"], ["/.well-known/security.txt", "text/plain"], ["/favicon.ico", "icon"], ["/og/kuracode.png", "image/png"]], async ([path, type]) => {
    const r = await get(path);
    check(path, r.ok && header(r, "content-type").includes(type), `HTTP ${r.status} ${header(r, "content-type")}`);
  });
  check("an address that doesn't exist says so", (await get("/nothing/here")).status === 404);

  // The project's own name at Vercel is no second address.
  if (base === SITE) {
    const r = await ask("https://kuracode-web.vercel.app/device?code=ABCD-EFGH");
    check("kuracode-web.vercel.app leads here", r.status === 308 && header(r, "location") === `${SITE}/device?code=ABCD-EFGH`, `${answer(r)} ${header(r, "location")}`);
  }

  // The API, passed on. 401 means that it knows this site and only misses the sign-in; 403 that it doesn't know it.
  check("/api/plans", (await get("/api/plans")).ok);
  for (const [path, method] of [["/api/sync/pull", "GET"], ["/api/sync/push", "POST"]]) {
    const r = await get(path, { method });
    check(`${path} asks for a sign-in`, r.status === 401, answer(r));
  }
  const approve = await get("/api/auth/device/approve", { method: "POST", body: "{}", headers: { Origin: SITE, "Content-Type": "application/json" } });
  check("the API accepts requests from the site", approve.status === 401, `HTTP ${approve.status}`);
  for (const origin of ["moz-extension://76c49c7a-562b-4265-a0f1-4dfecbf81e58", `chrome-extension://${"a".repeat(32)}`]) {
    const r = await get("/api/auth/device/code", { method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "POST" } });
    check(`the API accepts requests from ${origin.split(":")[0]}`, r.status === 204 && header(r, "access-control-allow-origin") === origin, `HTTP ${r.status}`);
  }

  const sums = (await (await get("/downloads/SHA256SUMS.txt")).text()).trim().split("\n").map((line) => line.split(/\s+/));
  check("three downloads", sums.length === 3, `${sums.length}`);
  await all(sums, async ([sum, file]) => {
    const r = await get(`/downloads/${file}`);
    check(`/downloads/${file} matches its checksum`, r.ok && createHash("sha256").update(Buffer.from(await r.arrayBuffer())).digest("hex") === sum, `HTTP ${r.status}`);
  });
  const older = await get("/downloads/kuracode-chrome-0.9.1.zip", { redirect: "follow" });
  check("an older version can still be downloaded", older.ok && Buffer.from(await older.arrayBuffer()).subarray(0, 2).toString() === "PK", `HTTP ${older.status}`);

  const entry = await (await get(/src="(\/app\/assets\/index-[^"]+)"/.exec(app)[1])).text();
  const parts = await Promise.all([...new Set(entry.match(/assets\/[\w-]+\.js/g))].map(async (f) => (await get(`/app/${f}`)).text()));
  check("signing in is set up in the app", parts.concat(entry).some((js) => js.includes(SUPABASE)) && /sb_publishable_/.test(parts.join("") + entry));
}

const run = (what, part) => part().catch((err) => check(what, false, err.message));
if (base === SITE) await run("Supabase answers", signInAndServer);
await run("everything on the site could be asked", site);
if (bad.length) console.error(`${good} fine, ${bad.length} not:\n${bad.map((b) => `  ✗ ${b}`).join("\n")}`);
else console.info(`All ${good} checks passed: ${base}`);
process.exitCode = bad.length ? 1 : 0;
