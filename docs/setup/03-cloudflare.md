# Cloudflare

Only the DNS records. For every name, Vercel shows the values under *Settings → Domains* of [its project](vercel.md): a CNAME record, and often a TXT record `_vercel` as proof. Several `_vercel` records can stand side by side. A name that was removed and added again gets a new proof value.

| Zone | Names |
| :--- | :--- |
| `wefik.world` | `kuracode`, `api-kuracode` |
| `genioussonu.me` | `app` and `api`, the addresses from before 0.11. When you give one up, delete its record here first, and only then the name in Vercel |

Leave the proxy off ("DNS only", the grey cloud). With it on, Vercel can't renew the certificates.
