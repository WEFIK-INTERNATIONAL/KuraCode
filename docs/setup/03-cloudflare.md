# Cloudflare

Only the DNS records, in the zone `wefik.world`: the names `kuracode` and `api-kuracode`. For each, Vercel shows the values under *Settings → Domains* of [its project](vercel.md): a CNAME record, and often a TXT record `_vercel` as proof. Several `_vercel` records can stand side by side. A name that was removed and added again gets a new proof value.

Leave the proxy off ("DNS only", the grey cloud). With it on, Vercel can't renew the certificates.

Giving up a name: delete its record here first, and only then the name in Vercel. Otherwise it points to Vercel without belonging to you there.
