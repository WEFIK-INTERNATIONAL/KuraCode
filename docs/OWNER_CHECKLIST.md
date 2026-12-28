# Owner checklist

What only you can do.

> The privacy policy and the terms were written to match what the software does. They are not legal advice. Have a lawyer read them before you charge money.

## Now

`kuracode.wefik.world` is online. `pnpm check:live` says at any time whether everything is in order.

1. **Signing in.** In [Supabase](https://supabase.com/dashboard/project/iirewsgozaaznncczqba/auth/url-configuration), *Authentication → URL Configuration*, set the Site URL to `https://kuracode.wefik.world`, add `https://kuracode.wefik.world/auth/callback` to the redirect URLs, and delete the one with `app.genioussonu.me`. Without this nobody can sign in.
2. **Publish the version that is ready**, in the order of [RELEASING.md](RELEASING.md): the tag, wait for the release, then `main`.
3. **Sign in once with GitHub and once with Google** at `https://kuracode.wefik.world/app`. Tests can't do this. If Google says the address doesn't match, add `https://iirewsgozaaznncczqba.supabase.co/auth/v1/callback` to the client in Google Cloud.
4. **Google Search.** Add the property `wefik.world` (type *Domain*) in [Search Console](https://search.google.com/search-console) and put the TXT record it shows into Cloudflare. It covers every site under `wefik.world`, and [Google's sign-in page](setup/02-google-cloud.md) needs it as well. Then submit `https://kuracode.wefik.world/sitemap.xml` under *Sitemaps*, and ask for `https://kuracode.wefik.world/` to be indexed with *URL inspection → Request indexing*.

## Letting go of genioussonu.me

KuraCode doesn't use it any more. Three places outside the code still name it, and it needs one last thing from you:

5. **Replace it** in [Google's consent screen](setup/02-google-cloud.md) (home page, privacy policy, terms, authorized domain), in [GitHub's OAuth app](setup/01-github.md) (homepage), and in the *About* box of the repository.
6. **Delete its records** in Cloudflare, zone `genioussonu.me`: the CNAME records `app` and `api`, and the two TXT records `_vercel` that name them.
7. **Keep the domain itself until January 27, 2027.** Extensions up to 0.10 go on sending their sign-in to `api.genioussonu.me`, and by that day the last of these sign-ins has expired. Whoever owned the domain earlier could use them.

## Soon

8. **Try deleting an account.** Sign in with a spare GitHub or Google account and choose *Account and sync → Delete account*. If KuraCode says that the name and email address are still in the sign-in service, the database doesn't let the API delete them. Then put `SUPABASE_SERVICE_ROLE_KEY` into the settings of `kuracode-api` on Vercel. Until that is done, delete such people by hand in Supabase under *Authentication → Users* when they write to you.
9. **Stores.** The texts are in `store/`. Chrome costs 5 dollars once; Edge and Firefox are free. A listing needs a privacy page that is online: use `https://kuracode.wefik.world/privacy`.
10. **GitHub settings.** The repository belongs to WEFIK-INTERNATIONAL now, so an admin of the organization has to do this: turn on *Secret scanning* and *Push protection*, and protect `main` against force pushes. Keep the repository public. The downloads come from its releases, and nobody could load them from a private one.
11. **Leftover Vercel projects.** Next to `kuracode-web` and `kuracode-api` the team `kuracodeofficial-3716` has `web` and `api`, which cancel every build. In the team `wefik-plugin` there is `kuracode`, where the site was going to live. None of them is needed any more. Look under *Settings → Domains* that no name you use is attached, then delete them.

## Before Pro costs money

12. Choose a price and a payment provider, and put the price in `docs/PRICING.md`. The [terms](../TERMS.md) promise that a price is announced first and that existing accounts keep Pro for at least 14 more days.
13. Set `PRO_UPGRADE_URL` to the checkout page and `KURACODE_PRO_MODE` to `paid` on the API project. Everybody's 14 days start with their first visit after that. Someone who pays needs a row in `subscriptions` with the status `active`: a webhook of your provider can write it, or `pnpm pro:grant <email> <days>` by hand.

---

How each service is set up, with its addresses and settings: [SETUP.md](SETUP.md).
