import { findCoupon, normCode } from "@/lib/coupons";
import { guardJson } from "@/lib/security";

// Checkout asks here whether a code is good. The real discount is worked out again, on the
// server, when the order is created.
export async function POST(req: Request) {
  const b = await guardJson(req, "coupon", 20, 600);
  if (b instanceof Response) return b;
  const c = await findCoupon(normCode(b.code)).catch(() => null);
  return c ? Response.json({ code: c.code, percent: c.percent }) : Response.json({ error: "invalid" }, { status: 404 });
}
