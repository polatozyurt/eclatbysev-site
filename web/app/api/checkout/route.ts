import type { NextRequest } from "next/server";
import { dicts, type Lang } from "@/lib/i18n";
import { DbOff, dbConfigured } from "@/lib/db";
import { createPayment, MollieOff, mollieConfigured } from "@/lib/mollie";
import { attachPayment, createOrder, unavailable, type Customer } from "@/lib/orders";
import { clientIp, envBroken, limited, readJson, sameOrigin, security } from "@/lib/security";
import { COUNTRIES, mollieAmount, priceCart, shippingFor } from "@/lib/shop";

const str = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function readCustomer(raw: unknown): Customer | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const c: Customer = {
    firstName: str(r.firstName, 60), lastName: str(r.lastName, 60), email: str(r.email, 120), phone: str(r.phone, 30),
    street: str(r.street), postal: str(r.postal, 12), city: str(r.city, 80), country: str(r.country, 2).toUpperCase(),
  };
  if (!c.firstName || !c.lastName || !c.street || !c.postal || !c.city) return null;
  if (!/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(c.email)) return null;
  if (/[<>\u0000-\u001f]/.test(`${c.firstName}${c.lastName}${c.street}${c.postal}${c.city}`)) return null;
  if (!COUNTRIES.some((x) => x.code === c.country)) return null;
  return c;
}

// Mollie wants phone numbers in E.164; anything else is left out rather than rejected.
const e164 = (p?: string) => {
  const d = (p ?? "").replace(/[\s().-]/g, "");
  return /^\+[1-9]\d{6,14}$/.test(d) ? d : undefined;
};

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) {
    await security(`Checkout başka bir siteden çağrıldı (Origin ${req.headers.get("origin")})`);
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return Response.json({ error: "invalid" }, { status: 415 });
  const ip = clientIp(req.headers);
  if (await limited(`checkout:${ip}`, 10, 600)) {
    await security(`Checkout istek sınırı aşıldı (IP ${ip})`);
    return Response.json({ error: "slow down" }, { status: 429, headers: { "Retry-After": "600" } });
  }
  const body = (await readJson(req)) as Record<string, unknown> | null;
  const lang: Lang = body?.lang === "nl" ? "nl" : "en";
  const cart = priceCart(body?.lines);
  const c = readCustomer(body?.customer);
  if (!cart || !c || body?.terms !== true) return Response.json({ error: "invalid" }, { status: 400 });
  // No payments without a key, and without a database the order would be lost after payment.
  if (envBroken() || !dbConfigured() || !mollieConfigured()) return Response.json({ error: "off" }, { status: 503 });

  const shipping = shippingFor(c.country);
  const total = cart.subtotal + shipping;
  const ref = `EBS-${Date.now().toString(36).toUpperCase()}`;
  const origin = process.env.SITE_URL ?? req.nextUrl.origin;
  const local = /localhost|127\.0\.0\.1/.test(origin);
  const address = {
    givenName: c.firstName, familyName: c.lastName, email: c.email, phone: e164(c.phone),
    streetAndNumber: c.street, postalCode: c.postal, city: c.city, country: c.country,
  };

  const lines = cart.items.map((i) => ({
    type: "physical",
    description: i.p.name,
    quantity: i.qty,
    sku: i.p.slug,
    unitPrice: { currency: "EUR", value: mollieAmount(i.p.price) },
    totalAmount: { currency: "EUR", value: mollieAmount(i.total) },
  }));
  if (shipping > 0) {
    lines.push({
      type: "shipping_fee", description: lang === "nl" ? "Verzending" : "Shipping", quantity: 1, sku: "shipping",
      unitPrice: { currency: "EUR", value: mollieAmount(shipping) }, totalAmount: { currency: "EUR", value: mollieAmount(shipping) },
    });
  }

  try {
    const gone = await unavailable(cart.items.map((i) => ({ slug: i.p.slug, qty: i.qty })));
    if (gone) return Response.json({ error: "stock", slug: gone.slug }, { status: 409 });
    await createOrder({
      ref, lang, customer: c, subtotal: cart.subtotal, shipping, total,
      items: cart.items.map((i) => ({ slug: i.p.slug, name: i.p.name, qty: i.qty, price: i.p.price })),
    });
    const payment = await createPayment({
      amount: { currency: "EUR", value: mollieAmount(total) },
      description: `Éclat by Sev ${ref}`,
      redirectUrl: `${origin}${dicts[lang].base}/checkout/thanks/?ref=${ref}`,
      // Mollie can't reach localhost; locally the thank-you page polls the status instead.
      ...(local ? {} : { webhookUrl: `${origin}/api/mollie/webhook/` }),
      locale: lang === "nl" ? "nl_NL" : "en_GB",
      metadata: { ref },
      lines,
      billingAddress: address,
      shippingAddress: address,
    });
    const checkoutUrl = payment._links.checkout?.href;
    if (!checkoutUrl) throw new Error("no checkout link");
    await attachPayment(ref, payment.id);
    return Response.json({ id: payment.id, ref, checkoutUrl });
  } catch (e) {
    if (e instanceof MollieOff || e instanceof DbOff) return Response.json({ error: "off" }, { status: 503 });
    console.error("[checkout]", e);
    return Response.json({ error: "server" }, { status: 502 });
  }
}
