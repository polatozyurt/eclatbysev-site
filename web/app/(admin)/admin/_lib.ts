import "server-only";
import { sql } from "@/lib/db";
import { allStock, SOLD, toOrder, type Order, type Status } from "@/lib/orders";
import { products } from "@/lib/products";

export const STATUS: Record<Status, { label: string; color: string }> = {
  pending: { label: "Ödeme bekleniyor", color: "var(--mute)" },
  paid: { label: "Yeni, ödendi", color: "var(--gold)" },
  packing: { label: "Paketleniyor", color: "var(--etsy)" },
  shipped: { label: "Kargoda", color: "#7d6bb0" },
  delivered: { label: "Teslim edildi", color: "var(--ok)" },
  failed: { label: "Ödeme başarısız", color: "var(--warn)" },
  canceled: { label: "Vazgeçildi", color: "var(--mute)" },
  expired: { label: "Süresi doldu", color: "var(--mute)" },
  refunded: { label: "İade edildi", color: "var(--warn)" },
};

export const CAT_TR = { necklaces: "Kolye", rings: "Yüzük", earrings: "Küpe" } as const;

export const eur0 = (n: number) => `€${n.toLocaleString("nl-NL", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
export const eur2 = (n: number) => `€${n.toLocaleString("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtDate = (d: Date) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: "Europe/Amsterdam" });
export const fmtTime = (d: Date) =>
  d.toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });

export function ago(d: Date) {
  const m = Math.round((Date.now() - d.getTime()) / 60000);
  if (m < 1) return "şimdi";
  if (m < 60) return `${m} dk önce`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} sa önce`;
  return fmtDate(d);
}

export type Filter = { status?: string; q?: string; channel?: string };

export async function listOrders(f: Filter, limit = 200): Promise<Order[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  const statuses =
    f.status === "unpaid" ? ["pending", "failed", "canceled", "expired"]
    : f.status === "open" ? ["paid", "packing"]
    : f.status && f.status in STATUS ? [f.status]
    : f.status === "all" ? null
    : [...SOLD, "refunded"];
  if (statuses) {
    params.push(statuses);
    where.push(`status = any($${params.length})`);
  }
  if (f.channel === "site" || f.channel === "etsy") {
    params.push(f.channel);
    where.push(`channel = $${params.length}`);
  }
  if (f.q?.trim()) {
    params.push(`%${f.q.trim().toLowerCase()}%`);
    where.push(`(lower(ref) like $${params.length} or lower(customer::text) like $${params.length} or lower(items::text) like $${params.length})`);
  }
  params.push(limit);
  const rows = await sql(
    `select * from orders ${where.length ? `where ${where.join(" and ")}` : ""} order by coalesce(paid_at, created_at) desc limit $${params.length}`,
    params,
  );
  return rows.map(toOrder);
}

export async function counts() {
  const rows = await sql("select status, count(*)::int as n from orders group by status");
  const c = Object.fromEntries(rows.map((r) => [String(r.status), Number(r.n)])) as Partial<Record<Status, number>>;
  return { paid: c.paid ?? 0, packing: c.packing ?? 0 };
}

export async function overview() {
  const days = 30;
  const rows = await sql(
    `select * from orders where status = any($1) and paid_at > now() - interval '${days} days'`,
    [SOLD],
  );
  const orders = rows.map(toOrder);
  const prev = await sql(
    `select count(*)::int as n, coalesce(sum(total), 0)::float as t from orders
     where status = any($1) and paid_at between now() - interval '${days * 2} days' and now() - interval '${days} days'`,
    [SOLD],
  );
  const revenue = orders.reduce((a, o) => a + o.total, 0);
  // One bar per day in Amsterdam time, oldest first.
  const key = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Europe/Amsterdam" });
  const series = [...Array(days)].map((_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 864e5);
    const k = key(d);
    const day = orders.filter((o) => key(o.paidAt!) === k);
    return {
      d,
      site: day.filter((o) => o.channel === "site").reduce((a, o) => a + o.total, 0),
      etsy: day.filter((o) => o.channel === "etsy").reduce((a, o) => a + o.total, 0),
    };
  });
  const sold = new Map<string, { qty: number; total: number }>();
  for (const o of orders)
    for (const i of o.items) {
      const s = sold.get(i.slug) ?? { qty: 0, total: 0 };
      s.qty += i.qty;
      s.total += i.qty * i.price;
      sold.set(i.slug, s);
    }
  return {
    revenue,
    count: orders.length,
    avg: orders.length ? revenue / orders.length : 0,
    prevCount: Number(prev[0]?.n ?? 0),
    prevRevenue: Number(prev[0]?.t ?? 0),
    series,
    sold,
  };
}

export async function productRows() {
  const stock = await allStock();
  const rows = await sql(
    `select item->>'slug' as slug, sum((item->>'qty')::int)::int as qty
     from orders, jsonb_array_elements(items) as item
     where status = any($1) and paid_at > now() - interval '30 days' group by 1`,
    [SOLD],
  );
  const sold = new Map(rows.map((r) => [String(r.slug), Number(r.qty)]));
  return products.map((p) => ({ p, stock: stock.get(p.slug) ?? { slug: p.slug, qty: null, active: true }, sold30: sold.get(p.slug) ?? 0 }));
}

export async function recentEvents(limit = 12) {
  const rows = await sql("select * from events order by at desc limit $1", [limit]);
  return rows.map((r) => ({ id: Number(r.id), at: new Date(r.at as string), kind: String(r.kind), ref: (r.ref as string) ?? null, message: String(r.message) }));
}
