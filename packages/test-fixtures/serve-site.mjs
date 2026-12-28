/**
 * The site the way Vercel serves it: packages/web/vercel.json decides about addresses, headers and what
 * is passed on. For the browser tests of the site, and for the app in the local live system.
 *
 *   node serve-site.mjs <folder> <port> [host]
 */
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".zip": "application/zip" };

/**
 * A `source` of vercel.json as a function: null, or the values of its names. It knows what our files use:
 * `:name`, `:name(pattern)`, `:name*` and `:name+` for several segments, and `(pattern)`.
 */
function compile(source) {
  const names = [];
  let re = "";
  let i = 0;
  const group = () => {
    const start = ++i;
    for (let depth = 1; depth; i++) {
      if (source[i] === "\\") i++;
      else if (source[i] === "(") depth++;
      else if (source[i] === ")") depth--;
    }
    return source.slice(start, i - 1);
  };
  while (i < source.length) {
    if (source[i] === "(") {
      names.push(String(names.length + 1));
      re += `(${group()})`;
    } else if (source[i] === ":") {
      const name = /^\w+/.exec(source.slice(++i))[0];
      i += name.length;
      names.push(name);
      const one = source[i] === "(" ? group() : "[^/]+";
      const many = "*+".includes(source[i] ?? " ") ? source[i++] : "";
      // The slash in front belongs to the segments: without them it isn't there either.
      if (many) re = re.replace(/\/$/, many === "*" ? `(?:/(${one}(?:/${one})*))?` : `/(${one}(?:/${one})*)`);
      else re += `(${one})`;
    } else re += source[i++].replace(/[.*+?^${}|[\]\\]/g, "\\$&");
  }
  const pattern = new RegExp(`^${re}$`);
  return (pathname) => {
    const found = pattern.exec(pathname);
    return found && Object.fromEntries(names.map((name, n) => [name, found[n + 1] ?? ""]));
  };
}
const fill = (destination, values) => destination.replace(/:(\w+)[*+]?/g, (all, name) => values[name] ?? all);

/**
 * `host` is the name it answers as, because some rules count for one name only. `api` answers what goes on to the
 * API; without it that part of the site is missing. `swap` changes addresses in headers and redirects, for
 * stand-ins on this machine.
 */
export function serveSite(dist, { host = "kuracode.wefik.world", api, swap = (value) => value } = {}) {
  const { redirects, rewrites, headers } = JSON.parse(readFileSync(new URL("../web/vercel.json", import.meta.url), "utf8"));
  const counts = ({ has = [] }) => has.every(({ type, value }) => type === "host" && value === host);
  const [moves, passes, extras] = [redirects, rewrites, headers].map((list) => list.filter(counts).map((rule) => ({ ...rule, match: compile(rule.source) })));
  /** The first rule that fits, with the address it leads to, or null. */
  const goes = (list, pathname) => {
    for (const rule of list) {
      const values = rule.match(pathname);
      if (values) return { ...rule, to: fill(rule.destination, values) };
    }
    return null;
  };
  const root = path.resolve(dist);
  const find = (p) => [p, `${p}.html`, `${p}/index.html`].map((x) => path.join(root, x)).find((x) => x.startsWith(root + path.sep) && existsSync(x) && statSync(x).isFile());

  return http.createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    const pathname = decodeURIComponent(url.pathname);
    // cleanUrls and trailingSlash: a page has one address, without .html, /index or a slash at the end.
    const clean = pathname.replace(/\/$/, "").replace(/\.html$/, "").replace(/\/index$/, "") || "/";
    if (clean !== pathname) return res.writeHead(308, { Location: clean + url.search }).end();
    const moved = goes(moves, pathname);
    if (moved) return res.writeHead(moved.permanent ? 308 : 307, { Location: swap(moved.to) + url.search }).end();
    const passed = find(pathname) ? undefined : goes(passes, pathname)?.to;
    if (passed?.startsWith("https:")) {
      if (!api || !pathname.startsWith("/api/")) return res.writeHead(502).end();
      const on = http.request(`${api}${req.url}`, { method: req.method, headers: { ...req.headers, host: new URL(api).host } }, (answer) => {
        res.writeHead(answer.statusCode, answer.headers);
        answer.pipe(res);
      });
      on.on("error", () => (res.headersSent ? res.destroy() : res.writeHead(502).end()));
      return req.pipe(on);
    }
    const known = find(passed ?? pathname);
    const file = known ?? path.join(root, "404.html");
    const extra = extras.filter((rule) => rule.match(pathname)).flatMap((rule) => rule.headers).filter((h) => h.key !== "Strict-Transport-Security");
    res.writeHead(known ? 200 : 404, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream", ...Object.fromEntries(extra.map((h) => [h.key, swap(h.value)])) });
    if (existsSync(file)) createReadStream(file).pipe(res);
    else res.end("Not found");
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [dist, port, host] = process.argv.slice(2);
  serveSite(dist, { host }).listen(Number(port), "localhost", () => console.info(`http://localhost:${port}`));
}
