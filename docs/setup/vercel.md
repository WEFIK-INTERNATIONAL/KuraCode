# Vercel

Two projects in the team `kuracodeofficial-3716` build from this repository. A push to `main` deploys them.

| Project | Root directory | Addresses |
| :--- | :--- | :--- |
| `kuracode-web` | `packages/web` | `kuracode.wefik.world`. Before 0.11: `app.genioussonu.me`, `kuracode-web.vercel.app` |
| `kuracode-api` | `packages/api` | `api-kuracode.wefik.world`, `kuracode-api.vercel.app`. Up to 0.10: `api.genioussonu.me` |

`kuracode-web` is the whole site. Its root is the folder of the web app because the project was made for that. `packages/web/vercel.json` builds `packages/home`, which takes the web app in, and is the map of every address, including what the old ones show.

Build commands, redirects and headers are in the `vercel.json` of each package, and the Node version is in `engines` of its `package.json`, so nothing of this has to be set in Vercel. *Include files outside the root directory* has to be on for both, because the packages share code.

## Settings of `kuracode-web`

They end up in public files. Never put a secret here.

| Name | Value |
| :--- | :--- |
| `VITE_PUBLIC_SUPABASE_URL` | the address of the Supabase project |
| `VITE_PUBLIC_SUPABASE_ANON_KEY` | its public key |
| `VITE_PUBLIC_SUPABASE_CUSTOM_DOMAIN` | only with [an address of your own](supabase-custom-domain.md) |

Without the first two the app works, but nobody can sign in. The build fails if the name of a server secret appears in its files.

## Settings of `kuracode-api`

| Name | Value |
| :--- | :--- |
| `DATABASE_URL`, or `SUPABASE_DB_PASSWORD` | the database: its whole address, or only the password. `SUPABASE_PROJECT_REF` and `SUPABASE_POOLER_HOST` replace the built-in project and host |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | to check who is signed in and to send live updates |
| `JWT_SECRET` | 32 or more random characters. Signs the extension's sessions; changing it signs every extension out |

These are needed. The rest is optional:

| Name | Value |
| :--- | :--- |
| `SUPABASE_SERVICE_ROLE_KEY` | only if *Delete account* can't remove the sign-in record without it |
| `KURACODE_PRO_MODE` | `early_access` (Pro is free, the default) or `paid` |
| `PRO_UPGRADE_URL` | where "Upgrade" leads. Without it: an email to support |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | [Upstash](07-upstash-redis.md) |
| `SENTRY_SERVER_DSN` | [Sentry](06-sentry.md) |
| `DATABASE_CA_CERT` | the text of the database certificate (Supabase, *Database → Settings → SSL Configuration*). With it the API checks that it is really talking to Supabase |
| `DISABLE_REALTIME` | any value switches live updates off |

A new setting takes effect with the next deployment.

The build applies missing database migrations before the new code goes live. If one fails, the deployment fails and the version before stays online.
