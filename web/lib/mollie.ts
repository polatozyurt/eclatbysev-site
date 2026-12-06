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

// Local development only: MOLLIE_API_KEY=test_dev_mock skips Mollie entirely.
// "Paying" jumps straight to the thank-you page and the payment reads as paid,
// so the order flow and the dashboard can be tried without a Mollie account.
const MOCK = "test_dev_mock";
const mock = () => process.env.NODE_ENV !== "production" && process.env.MOLLIE_API_KEY === MOCK;

export const mollieConfigured = () => {
  const k = process.env.MOLLIE_API_KEY ?? "";
  if (k === MOCK) return mock();
  return !!k && (!k.startsWith("live_") || process.env.SHOP_LIVE === "1");
};

export const createPayment = (body: { redirectUrl: string; metadata: { ref: string }; amount: MolliePayment["amount"]; description: string } & Record<string, unknown>) => {
  if (mock()) {
    const id = `tr_devmock${body.metadata.ref.replace(/[^A-Za-z0-9]/g, "")}`;
    return Promise.resolve<MolliePayment>({ id, status: "open", amount: body.amount, description: body.description, metadata: body.metadata, _links: { checkout: { href: body.redirectUrl } } });
  }
  return call<MolliePayment>("/payments", { method: "POST", body: JSON.stringify(body) });
};

export const getPayment = (id: string) => {
  if (mock() && id.startsWith("tr_devmock")) {
    const ref = `EBS-${id.slice("tr_devmock".length + 3)}`;
    return Promise.resolve<MolliePayment>({ id, status: "paid", amount: { currency: "EUR", value: "0.00" }, description: "", metadata: { ref }, _links: {} });
  }
  return call<MolliePayment>(`/payments/${encodeURIComponent(id)}`);
};

export const isTestMode = () => !process.env.MOLLIE_API_KEY?.startsWith("live_");
