import type { NextRequest } from "next/server";
import { getPayment, MollieOff } from "@/lib/mollie";

// The thank-you page asks here whether its payment went through.
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!/^tr_[A-Za-z0-9]{4,40}$/.test(id)) return Response.json({ error: "invalid" }, { status: 400 });
  try {
    const p = await getPayment(id);
    return Response.json({ status: p.status, ref: p.metadata?.ref ?? null }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    if (e instanceof MollieOff) return Response.json({ error: "off" }, { status: 503 });
    return Response.json({ error: "unknown" }, { status: 404 });
  }
}
