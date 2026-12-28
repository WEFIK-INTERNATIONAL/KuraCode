# Handoff

For whoever continues here. The state of things is in [STATE.md](STATE.md); this is what the code doesn't tell you.

- **Releasing** is a decision of the owner. [../RELEASING.md](../RELEASING.md) has the steps; `pnpm bump` does all the edits. While a version is live on the web but not released, `docs/WHATS_NEW.md` says so in one sentence, which `pnpm bump` replaces with the date.
- **After a deployment** `pnpm check:live` asks the live site for everything. `https://api-kuracode.wefik.world/readyz` has to say `current` under `schema.status`. The Vercel CLI on the development machine belongs to another team, so this is the way to see it. The site doesn't pass `/readyz` and `/healthz` on.
- **What ships must not link to the repository.** `scripts/verify-shipped-clean.ts` enforces it. Downloads are at `/downloads/…`: the current version is part of the site, and `packages/web/vercel.json` fetches older ones from the release.
- **The documents are pages.** `/docs`, `/privacy`, `/terms`, `/pricing`, `/permissions`, `/security`, `/support` and `/changelog` are rendered by `packages/home` from the Markdown files in this repository. Change the file, not a copy.
- **Clients up to 0.10 can't reach this API any more**, because their address is gone (DECISIONS #38). They work on the device. After an update in the same folder their sign-in still counts for 30 days. The API still understands what 0.9.1 sends (no `scope`, fewer fields); nothing needs that now.
- **Two things are the way they are because a test can't reach them**: signing in with a real provider (tests use a stand-in for Supabase), and the browser's own menus and address bar.
- **Machines**: the browser tests start several Chromium windows. With little memory, use `--workers=1`.
