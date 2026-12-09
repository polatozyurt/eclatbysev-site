# Éclat by Sev — Next.js storefront

New version of eclatbysev.com, ported from the live site (Dec 2026) with added motion.
Runs on **Cloudflare Workers** via the [OpenNext Cloudflare adapter](https://opennext.js.org/cloudflare) (Git-connected build, **Root directory = `web`**).

```
npm install
npm run dev      # http://localhost:3000
npm run build
npm run preview  # build and run in the local Workers runtime (workerd)
npm run deploy   # manual deploy with wrangler (normally Cloudflare builds from Git)
```

- `lib/products.ts` — the 18 products (order, price, Etsy listing id, alt text EN/NL)
- `lib/i18n.ts` — all English and Dutch copy; `*word*` is set in the italic accent
- `app/(en)` and `app/(nl)/nl` — one root layout per language, same URLs as the live site
- `components/` — sections; motion uses `motion` + `lenis`, all of it off under "reduce motion"

`npm run typecheck` runs the type check (GitHub Actions runs it and `npm run build` on every PR).

## Shop, checkout and admin

- Checkout: Mollie (`app/api/checkout`, webhook at `/api/mollie/webhook/`). The cart is hidden from visitors until the shop is opened.
- Admin dashboard (orders, stock, customer emails): `/admin`, one shared password.

Environment variables (Cloudflare → Workers & Pages → eclatbysev → Settings → Variables and Secrets; keys are **Secrets**, `NEXT_PUBLIC_SHOP_OPEN` is also needed under **Build → Variables** because it is baked in at build time):

| Key | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres (Neon connection string) |
| `ADMIN_PASSWORD` | Admin login, 10+ characters |
| `MOLLIE_API_KEY` | `test_…` first, `live_…` at launch |
| `SHOP_LIVE` | `1` to allow a `live_` key |
| `NEXT_PUBLIC_SHOP_OPEN` | `1` shows the cart to everyone (and the footer switches from "handled by Etsy" to "payments by Mollie") |
| `RESEND_API_KEY`, `MAIL_FROM` | Customer emails; the domain must be verified in Resend |
| `ADMIN_EMAIL` | Gets a short email for every paid order |
| `SITE_URL` | Optional, `https://eclatbysev.com`; used for Mollie redirect and webhook URLs |

`/admin/settings` shows which of these are connected.

## Launch checklist

1. Neon connected, `ADMIN_PASSWORD` set, `/admin/settings` shows everything green.
2. Test payment with a `test_` Mollie key: order shows up in `/admin`, stock goes down, confirmation email arrives (preview with `?cart=1`).
3. Legal pages reviewed (`lib/legal.ts`), plus company name, address, KvK and VAT number added to the site.
4. Switch to the `live_` key, set `SHOP_LIVE=1`, make one real small payment and refund it.
5. Set `NEXT_PUBLIC_SHOP_OPEN=1` and redeploy.
6. Move the domain to Cloudflare (see below), then go live.

## Cloudflare setup

Runtime notes: `nodejs_compat` is on (the admin cookie uses `node:crypto`, which Workers supports). Neon is reached over HTTP/fetch, Mollie and Resend are plain `fetch`, so none of that changes. The local-only PGlite dev database is never bundled into the Worker. The bundle is about 1.2 MiB gzipped, inside the Free plan's 3 MiB limit. `next/image` resizing uses the Cloudflare Images binding (`IMAGES`).

1. Workers & Pages → Create → **Import a repository** → `eclatbysev-site`. Root directory `web`, build command `npx opennextjs-cloudflare build`, deploy command `npx wrangler deploy`, project name `eclatbysev` (must match `wrangler.jsonc`).
2. Settings → Variables and Secrets: add the keys from the table above (`DATABASE_URL`, `ADMIN_PASSWORD`, `MOLLIE_API_KEY`, `RESEND_API_KEY`, `MAIL_FROM`, `ADMIN_EMAIL`, `SITE_URL`, `SHOP_LIVE` when ready). Settings → Build → Variables: `NEXT_PUBLIC_SHOP_OPEN` when opening the shop.
3. Open the `*.workers.dev` URL and check `/`, `/nl/`, `/admin/settings/`. Run the test payment there (set `SITE_URL` to that URL while testing, since Mollie needs a public webhook URL).
4. Add the site to Cloudflare (Add a domain → `eclatbysev.com`, Free plan). Copy over existing DNS records (MX/mail, Resend DKIM/SPF) before switching, then set Cloudflare's two nameservers at Namecheap (Domain → Nameservers → Custom DNS). Wait until the zone is Active.
5. Worker → Settings → Domains & Routes → add custom domains `eclatbysev.com` and `www.eclatbysev.com`.
6. `www` → apex: Rules → Redirect Rules → `www.eclatbysev.com/*` → `https://eclatbysev.com/${1}`, 301, preserve query string. (The `www` hostname needs a proxied DNS record, or the custom domain above.)
7. SSL/TLS → Full (strict), Always Use HTTPS on. Set `SITE_URL=https://eclatbysev.com`.
8. After the move works, remove the old Netlify/Vercel deployments.
