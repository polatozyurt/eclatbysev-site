import { currentCustomer, listAddresses } from "@/lib/customers";
import { sql } from "@/lib/db";
import { toOrder } from "@/lib/orders";

// The browser asks here who is logged in: checkout prefill and the account page.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  const c = await currentCustomer().catch(() => null);
  if (!c) return Response.json({ customer: null }, { headers });
  const [addresses, rows] = await Promise.all([
    listAddresses(c.id),
    sql("select * from orders where customer_id = $1 and status <> 'pending' order by created_at desc limit 20", [c.id]),
  ]);
  const orders = rows.map(toOrder).map((o) => ({ ref: o.ref, status: o.status, total: o.total, createdAt: o.createdAt.toISOString(), items: o.items.map((i) => `${i.name}${i.qty > 1 ? ` × ${i.qty}` : ""}`) }));
  return Response.json({ customer: c, addresses, orders }, { headers });
}
