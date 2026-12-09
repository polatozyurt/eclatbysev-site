import "server-only";
import { logEvent, sql } from "./db";
import { security } from "./security";
import { redeemCoupon, releaseCoupon } from "./coupons";
import { sendOrderConfirmation, sendOwnerNotice } from "./email";
import { findProduct } from "./shop";
import type { Lang } from "./i18n";

export type Customer = { firstName: string; lastName: string; email: string; phone?: string; street: string; postal: string; city: string; country: string };
export type Item = { slug: string; name: string; qty: number; price: number };

// pending → paid → packing → shipped → delivered. failed/canceled/expired come
// from Mollie for unpaid orders; refunded is set by hand after a refund.
export type Status = "pending" | "paid" | "packing" | "shipped" | "delivered" | "failed" | "canceled" | "expired" | "refunded";
export const UNPAID: Status[] = ["pending", "failed", "canceled", "expired"];
export const SOLD: Status[] = ["paid", "packing", "shipped", "delivered"];

export type Order = {
  id: number;
  ref: string;
  channel: "site" | "etsy";
  mollieId: string | null;
  status: Status;
  lang: Lang;
  customer: Customer;
  items: Item[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  customerId: number | null;
  shipping: number;
  total: number;
  carrier: string | null;
  tracking: string | null;
  note: string | null;
  createdAt: Date;
  paidAt: Date | null;
  shippedAt: Date | null;
  confirmSentAt: Date | null;
  shipSentAt: Date | null;
};

const date = (v: unknown) => (v ? new Date(v as string) : null);
const json = <T,>(v: unknown): T => (typeof v === "string" ? JSON.parse(v) : v) as T;

export function toOrder(r: Record<string, unknown>): Order {
  return {
    id: Number(r.id),
    ref: String(r.ref),
    channel: r.channel as Order["channel"],
    mollieId: (r.mollie_id as string) ?? null,
    status: r.status as Status,
    lang: r.lang === "nl" ? "nl" : "en",
    customer: json<Customer>(r.customer),
    items: json<Item[]>(r.items),
    subtotal: Number(r.subtotal),
    discount: Number(r.discount ?? 0),
    couponCode: (r.coupon_code as string) ?? null,
    customerId: r.customer_id == null ? null : Number(r.customer_id),
    shipping: Number(r.shipping),
    total: Number(r.total),
    carrier: (r.carrier as string) ?? null,
    tracking: (r.tracking as string) ?? null,
    note: (r.note as string) ?? null,
    createdAt: date(r.created_at)!,
    paidAt: date(r.paid_at),
    shippedAt: date(r.shipped_at),
    confirmSentAt: date(r.confirm_sent_at),
    shipSentAt: date(r.ship_sent_at),
  };
}

export async function getOrder(ref: string) {
  const rows = await sql("select * from orders where ref = $1", [ref]);
  return rows[0] ? toOrder(rows[0]) : null;
}

export async function createOrder(o: { ref: string; lang: Lang; customer: Customer; items: Item[]; subtotal: number; discount?: number; couponCode?: string | null; customerId?: number | null; shipping: number; total: number }) {
  await sql(
    `insert into orders (ref, status, lang, customer, items, subtotal, discount, coupon_code, customer_id, shipping, total) values ($1, 'pending', $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [o.ref, o.lang, JSON.stringify(o.customer), JSON.stringify(o.items), o.subtotal, o.discount ?? 0, o.couponCode ?? null, o.customerId ?? null, o.shipping, o.total],
  );
}

export const attachPayment = (ref: string, mollieId: string) =>
  sql("update orders set mollie_id = $2, updated_at = now() where ref = $1", [ref, mollieId]);

// Stock: qty null means "not counted" (never sells out); active false hides the
// add-to-bag button and refuses checkout.
export type Stock = { slug: string; qty: number | null; active: boolean };

export async function allStock(): Promise<Map<string, Stock>> {
  const rows = await sql("select slug, qty, active from stock");
  return new Map(rows.map((r) => [String(r.slug), { slug: String(r.slug), qty: r.qty == null ? null : Number(r.qty), active: !!r.active }]));
}

export async function unavailable(items: { slug: string; qty: number }[]) {
  const stock = await allStock();
  return items.find((i) => {
    const s = stock.get(i.slug);
    return s && (!s.active || (s.qty != null && s.qty < i.qty));
  });
}

// Called from the Mollie webhook (and the status poll) with the status Mollie reports.
// Every step is guarded by the order's current status, so repeats do nothing.
export async function applyPaymentStatus(mollieId: string, status: string, paid?: { amount: { currency: string; value: string }; ref?: string }) {
  if (status === "paid" || status === "authorized") {
    // The money Mollie reports must match the order we priced ourselves.
    const known = (await sql("select ref, total from orders where mollie_id = $1", [mollieId]))[0];
    if (!known) {
      await security(`Mollie ödemesi ${mollieId} hiçbir siparişle eşleşmiyor`);
      return;
    }
    const devMock = process.env.NODE_ENV !== "production" && mollieId.startsWith("tr_devmock");
    if (paid && !devMock && (paid.amount.currency !== "EUR" || Math.round(Number(paid.amount.value) * 100) !== Math.round(Number(known.total) * 100) || (paid.ref && paid.ref !== known.ref))) {
      await security(`Ödeme tutarı uyuşmuyor: Mollie ${paid.amount.value} ${paid.amount.currency}, sipariş €${Number(known.total).toFixed(2)}. Sipariş ödendi sayılmadı`, String(known.ref));
      return;
    }
    const rows = await sql(
      `update orders set status = 'paid', paid_at = now(), updated_at = now()
       where mollie_id = $1 and status = any($2) returning *`,
      [mollieId, UNPAID],
    );
    if (!rows[0]) return;
    const o = toOrder(rows[0]);
    if (o.couponCode) await redeemCoupon(o.couponCode, o.ref).catch((e) => console.error("[coupon]", e));
    for (const i of o.items) {
      await sql("update stock set qty = greatest(qty - $2, 0), updated_at = now() where slug = $1 and qty is not null", [i.slug, i.qty]);
    }
    await logEvent("order", `Yeni sipariş ödendi: €${o.total.toFixed(2)}, ${o.items.length} ürün`, o.ref);
    const low = await sql("select slug, qty from stock where qty is not null and qty <= 1 and slug = any($1)", [o.items.map((i) => i.slug)]);
    for (const l of low) await logEvent("stock", `Stok azaldı: ${findProduct(String(l.slug))?.name ?? l.slug} → ${l.qty}`);
    await confirmOnce(o);
    await sendOwnerNotice(o).catch((e) => console.error("[owner mail]", e));
    return;
  }
  if (status === "failed" || status === "canceled" || status === "expired") {
    const gone = await sql("update orders set status = $2, updated_at = now() where mollie_id = $1 and status = 'pending' returning ref, coupon_code", [mollieId, status]);
    // An unpaid order gives its coupon back.
    if (gone[0]?.coupon_code) await releaseCoupon(String(gone[0].ref)).catch((e) => console.error("[coupon]", e));
  }
}

async function confirmOnce(o: Order) {
  // Claim the email first so two webhook calls can't both send it.
  const claimed = await sql("update orders set confirm_sent_at = now() where id = $1 and confirm_sent_at is null returning id", [o.id]);
  if (!claimed[0]) return;
  try {
    const sent = await sendOrderConfirmation(o);
    if (sent) await logEvent("mail", `Onay e-postası gönderildi: ${o.customer.email}`, o.ref);
    else await sql("update orders set confirm_sent_at = null where id = $1", [o.id]);
  } catch (e) {
    console.error("[confirm mail]", e);
    await sql("update orders set confirm_sent_at = null where id = $1", [o.id]);
    await logEvent("error", "Onay e-postası gönderilemedi", o.ref);
  }
}
