# Owner checklist

What only you can do.

> The privacy policy and the terms were written to match what the software does. They are not legal advice. Have a lawyer read them before you charge money.

## Now: bring 0.11 online

`kuracode.wefik.world` and `api-kuracode.wefik.world` are set up. `pnpm check:live` says at any time which of these steps is still missing.

1. **The two old names.** In Vercel, *Settings → Domains*, add `api.genioussonu.me` to the project `kuracode-api` and `app.genioussonu.me` to `kuracode-web`. Their CNAME records are still there. If Vercel asks for proof, it shows a new value: put it into the TXT record `_vercel` at Cloudflare (zone `genioussonu.me`), in place of the old value for that name. Extensions up to 0.10 sync through the first name, and the second one opens the page that brings people's libraries along. Don't put this off. Those extensions go on sending their sign-in to that name, so it must not end up with anybody else.
2. **Signing in.** In [Supabase](https://supabase.com/dashboard/project/iirewsgozaaznncczqba/auth/url-configuration), *Authentication → URL Configuration*, set the Site URL to `https://kuracode.wefik.world` and add `https://kuracode.wefik.world/auth/callback` to the redirect URLs. Keep the one that is there. Without this nobody can sign in.
3. **Release and push**, in the order of [RELEASING.md](RELEASING.md): the tag, wait for the release, then `main`.
4. **Sign in once with GitHub and once with Google** at `https://kuracode.wefik.world/app`. Tests can't do this. If Google says the address doesn't match, add `https://iirewsgozaaznncczqba.supabase.co/auth/v1/callback` to the client in Google Cloud.
5. **Google Search.** After the push, add the property `wefik.world` (type *Domain*) in [Search Console](https://search.google.com/search-console) and put the TXT record it shows into Cloudflare. It covers every site under `wefik.world`, and [Google's sign-in page](setup/02-google-cloud.md) needs it as well. Then submit `https://kuracode.wefik.world/sitemap.xml` under *Sitemaps*, and ask for `https://kuracode.wefik.world/` to be indexed with *URL inspection → Request indexing*.

## Soon

6. **Give up `app.genioussonu.me`.** Leave people two or three months: a library that is still there without an account can't be reached afterwards. First put the new address into [Google's consent screen](setup/02-google-cloud.md) and [GitHub's OAuth app](setup/01-github.md). Then, in this order: delete its redirect URL in Supabase, the DNS record `app` in the zone `genioussonu.me` at Cloudflare, and last the name under *Settings → Domains* of `kuracode-web`. The other way round, the name would point to Vercel without belonging to you there. The project itself stays: it is the site. Keep `api.genioussonu.me` too, because extensions up to 0.10 call it.
7. **Try deleting an account.** Sign in with a spare GitHub or Google account and choose *Account and sync → Delete account*. If KuraCode says that the name and email address are still in the sign-in service, the database doesn't let the API delete them. Then put `SUPABASE_SERVICE_ROLE_KEY` into the settings of `kuracode-api` on Vercel. Until that is done, delete such people by hand in Supabase under *Authentication → Users* when they write to you.
8. **Stores.** The texts are in `store/`. Chrome costs 5 dollars once; Edge and Firefox are free. A listing needs a privacy page that is online: use `https://kuracode.wefik.world/privacy`.
9. **GitHub settings.** The repository belongs to WEFIK-INTERNATIONAL now, so an admin of the organization has to do this: turn on *Secret scanning* and *Push protection*, and protect `main` against force pushes. Set the website in the *About* box to `https://kuracode.wefik.world`. Keep the repository public. The downloads come from its releases, and nobody could load them from a private one.
10. **Leftover Vercel projects.** Next to `kuracode-web` and `kuracode-api` the team `kuracodeofficial-3716` has `web` and `api`, which cancel every build. In the team `wefik-plugin` there is `kuracode`, where the site was going to live. None of them is needed any more. Look under *Settings → Domains* that no name you use is attached, then delete them.

## Before Pro costs money

11. Choose a price and a payment provider, and put the price in `docs/PRICING.md`. The [terms](../TERMS.md) promise that a price is announced first and that existing accounts keep Pro for at least 14 more days.
12. Set `PRO_UPGRADE_URL` to the checkout page and `KURACODE_PRO_MODE` to `paid` on the API project. Everybody's 14 days start with their first visit after that. Someone who pays needs a row in `subscriptions` with the status `active`: a webhook of your provider can write it, or `pnpm pro:grant <email> <days>` by hand.

---

How each service is set up, with its addresses and settings: [SETUP.md](SETUP.md).
