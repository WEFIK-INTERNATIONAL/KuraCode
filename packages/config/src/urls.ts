/** The addresses of the product, in one place. */
export const SUPPORT_EMAIL = "info@wefik.in";
/** Everything KuraCode has: the public pages, the app, shared links and the API. */
export const SITE_URL = "https://kuracode.wefik.world";
/** A server on this machine, for development and tests. */
export const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/**
 * In development and tests a setting replaces the default. Only a server on this machine counts, so that nothing
 * left behind in the settings of the live server can send people elsewhere. A browser has no `process`, so it
 * always gets the default.
 */
function setting(fallback: string, name: string): string {
  const value = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name]?.replace(/\/$/, "");
  return value && LOCAL.test(value) ? value : fallback;
}

export function getAppUrls() {
  const app = setting(SITE_URL, "APP_BASE_URL");
  return {
    appBaseUrl: app,
    /** /api on the site is passed on to the server (packages/web/vercel.json), wherever that runs. */
    apiBaseUrl: setting(app, "API_BASE_URL"),
    homeUrl: `${SITE_URL}/`,
    supportUrl: `${app}/support`,
    joinUrl: (code: string) => `${app}/join/${encodeURIComponent(code)}`,
    shareUrl: (id: string) => `${app}/s/${encodeURIComponent(id)}`,
    deviceApproveUrl: (code?: string) => (code ? `${app}/device?code=${encodeURIComponent(code)}` : `${app}/device`),
  };
}
