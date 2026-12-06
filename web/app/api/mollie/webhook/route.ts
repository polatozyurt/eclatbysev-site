import { getPayment } from "@/lib/mollie";
import { applyPaymentStatus } from "@/lib/orders";

// Mollie posts `id=tr_…` here whenever a payment changes. We never trust the body:
// the status is always fetched back from Mollie, then applied to the order
// (paid: stock goes down, confirmation email goes out, exactly once).
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const id = String(form?.get("id") ?? "");
  if (!/^tr_[A-Za-z0-9]{4,40}$/.test(id)) return new Response(null, { status: 400 });
  try {
    const p = await getPayment(id);
    console.log(`[mollie] ${p.metadata?.ref ?? "?"} ${p.id} ${p.status} ${p.amount.value} ${p.amount.currency}`);
    await applyPaymentStatus(p.id, p.status);
    return new Response(null, { status: 200 });
  } catch (e) {
    console.error("[mollie webhook]", e);
    // A non-2xx answer makes Mollie retry later.
    return new Response(null, { status: 500 });
  }
}
