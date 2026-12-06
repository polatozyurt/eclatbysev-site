import { getPayment } from "@/lib/mollie";

// Mollie posts `id=tr_…` here whenever a payment changes. We never trust the body:
// the status is always fetched back from Mollie. Saving orders, stock and the
// confirmation email hook in here in the next phase (admin dashboard).
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const id = String(form?.get("id") ?? "");
  if (!/^tr_[A-Za-z0-9]{4,40}$/.test(id)) return new Response(null, { status: 400 });
  try {
    const p = await getPayment(id);
    console.log(`[mollie] ${p.metadata?.ref ?? "?"} ${p.id} ${p.status} ${p.amount.value} ${p.amount.currency}`);
    return new Response(null, { status: 200 });
  } catch (e) {
    console.error("[mollie webhook]", e);
    // A non-2xx answer makes Mollie retry later.
    return new Response(null, { status: 500 });
  }
}
