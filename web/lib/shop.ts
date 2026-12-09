import { products, type Product } from "./products";

// Shared by the browser (cart, checkout form) and the server (payment creation).

export type CartLine = { slug: string; qty: number };

export const MAX_QTY = 5;
export const SHIPPING_NL = 0;
export const SHIPPING_EU = 9.95;

// EU countries we ship to. NL ships free, the rest pay a flat rate.
export const COUNTRIES: { code: string; en: string; nl: string }[] = [
  { code: "NL", en: "Netherlands", nl: "Nederland" },
  { code: "BE", en: "Belgium", nl: "België" },
  { code: "DE", en: "Germany", nl: "Duitsland" },
  { code: "FR", en: "France", nl: "Frankrijk" },
  { code: "LU", en: "Luxembourg", nl: "Luxemburg" },
  { code: "AT", en: "Austria", nl: "Oostenrijk" },
  { code: "DK", en: "Denmark", nl: "Denemarken" },
  { code: "ES", en: "Spain", nl: "Spanje" },
  { code: "IT", en: "Italy", nl: "Italië" },
  { code: "PT", en: "Portugal", nl: "Portugal" },
  { code: "IE", en: "Ireland", nl: "Ierland" },
  { code: "SE", en: "Sweden", nl: "Zweden" },
  { code: "FI", en: "Finland", nl: "Finland" },
  { code: "PL", en: "Poland", nl: "Polen" },
  { code: "CZ", en: "Czechia", nl: "Tsjechië" },
  { code: "GR", en: "Greece", nl: "Griekenland" },
];

export const shippingFor = (country: string) => (country === "NL" ? SHIPPING_NL : SHIPPING_EU);

export const findProduct = (slug: string): Product | undefined => products.find((p) => p.slug === slug);

export const eur = (n: number) => `€${n.toFixed(2).replace(".", ",").replace(",00", "")}`;
export const mollieAmount = (n: number) => n.toFixed(2);

// Turns untrusted cart input into priced lines from our own catalogue.
export function priceCart(lines: unknown): { items: { p: Product; qty: number; total: number }[]; subtotal: number } | null {
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > products.length) return null;
  const items: { p: Product; qty: number; total: number }[] = [];
  for (const l of lines) {
    if (!l || typeof l !== "object") return null;
    const { slug, qty } = l as Record<string, unknown>;
    const p = typeof slug === "string" ? findProduct(slug) : undefined;
    if (!p || typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    if (items.some((i) => i.p.slug === p.slug)) return null;
    items.push({ p, qty, total: p.price * qty });
  }
  return { items, subtotal: items.reduce((a, i) => a + i.total, 0) };
}

// The cart stays hidden from visitors until the shop opens. Visit any page with
// ?cart=1 to switch it on in your own browser (?cart=0 switches it off), or set
// NEXT_PUBLIC_SHOP_OPEN=1 in Cloudflare (build variable) to open it for everyone.
export const SHOP_OPEN = process.env.NEXT_PUBLIC_SHOP_OPEN === "1";
export const PREVIEW_KEY = "eclat-cart-preview";
export const CART_KEY = "eclat-cart";
export const PAYMENT_KEY = "eclat-payment";
