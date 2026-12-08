# Éclat by Sev — Next.js storefront

New version of eclatbysev.com, ported from the live site (Dec 2026) with added motion.
Deploys to Vercel with **Root Directory = `web`**.

```
npm install
npm run dev      # http://localhost:3000
npm run build
```

- `lib/products.ts` — the 18 products (order, price, Etsy listing id, alt text EN/NL)
- `lib/i18n.ts` — all English and Dutch copy; `*word*` is set in the italic accent
- `app/(en)` and `app/(nl)/nl` — one root layout per language, same URLs as the live site
- `components/` — sections; motion uses `motion` + `lenis`, all of it off under "reduce motion"

`npm run typecheck` runs the type check (GitHub Actions runs it and `npm run build` on every PR).

## Shop, checkout and admin

- Checkout: Mollie (`app/api/checkout`, webhook at `/api/mollie/webhook/`). The cart is hidden from visitors until the shop is opened.
- Admin dashboard (orders, stock, customer emails): `/admin`, one shared password.

Environment variables (Vercel → eclatbysev → Settings → Environment Variables):

| Key | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres (added by the Vercel Neon integration) |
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
6. Vercel: redirect `www.eclatbysev.com` to `eclatbysev.com`; point the domain's DNS at Vercel (the old Netlify site stays up until then).
