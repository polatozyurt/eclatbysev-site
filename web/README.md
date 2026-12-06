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

Checkout still goes to Etsy. Mollie checkout and the admin dashboard come next.
