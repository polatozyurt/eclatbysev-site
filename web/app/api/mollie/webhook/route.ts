import { getPayment } from "@/lib/mollie";
import { applyPaymentStatus } from "@/lib/orders";
import { clientIp, limited, security } from "@/lib/security";

// Mollie posts `id=tr_…` here whenever a payment changes. We never trust the body:
// the status is always fetched back from Mollie, then applied to the order
// (paid: stock goes down, confirmation email goes out, exactly once).
export async function POST(req: Request) {
  // Mollie sends a short form body; anything big is not Mollie.
  if (Number(req.headers.get("content-length") ?? "0") > 2000) return new Response(null, { status: 413 });
  const form = await req.formData().catch(() => null);
  const id = String(form?.get("id") ?? "");
  if (!/^tr_[A-Za-z0-9]{4,40}$/.test(id)) {
    const ip = clientIp(req.headers);
    if (!(await limited(`badhook:${ip}`, 5, 600))) await security(`Geçersiz Mollie webhook isteği (IP ${ip})`);
    return new Response(null, { status: 400 });
  }
  try {
    const p = await getPayment(id);
    console.log(`[mollie] ${p.metadata?.ref ?? "?"} ${p.id} ${p.status} ${p.amount.value} ${p.amount.currency}`);
    await applyPaymentStatus(p.id, p.status, { amount: p.amount, ref: p.metadata?.ref });
    return new Response(null, { status: 200 });
  } catch (e) {
    // An id Mollie doesn't know (404) is a forged call; log it, but don't make Mollie retry.
    if (e instanceof Error && /^Mollie 404/.test(e.message)) {
      await security(`Mollie'nin tanımadığı ödeme numarasıyla webhook çağrıldı (IP ${clientIp(req.headers)})`);
      return new Response(null, { status: 200 });
    }
    console.error("[mollie webhook]", e);
    // A non-2xx answer makes Mollie retry later.
    return new Response(null, { status: 500 });
  }
}
