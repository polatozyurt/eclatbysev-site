import "server-only";

// Minimal Mollie Payments API client (https://docs.mollie.com/reference/create-payment).
// MOLLIE_API_KEY lives only in Vercel's environment variables and web/.env.local.
// A live_ key is refused unless SHOP_LIVE=1, so test mode can't take real money by accident.

const API = "https://api.mollie.com/v2";

export type MollieStatus = "open" | "pending" | "authorized" | "paid" | "canceled" | "expired" | "failed";

export type MolliePayment = {
  id: string;
  status: MollieStatus;
  amount: { currency: string; value: string };
  description: string;
  metadata: { ref?: string } | null;
  _links: { checkout?: { href: string } };
};

export class MollieOff extends Error {}

function key() {
  const k = process.env.MOLLIE_API_KEY;
  if (!k) throw new MollieOff("MOLLIE_API_KEY is not set");
  if (k.startsWith("live_") && process.env.SHOP_LIVE !== "1") throw new MollieOff("live key without SHOP_LIVE=1");
  return k;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`Mollie ${res.status}: ${body?.detail ?? res.statusText}`);
  return body as T;
}

export const createPayment = (body: unknown) => call<MolliePayment>("/payments", { method: "POST", body: JSON.stringify(body) });

export const getPayment = (id: string) => call<MolliePayment>(`/payments/${encodeURIComponent(id)}`);

export const isTestMode = () => !process.env.MOLLIE_API_KEY?.startsWith("live_");
