import "server-only";
import { sql } from "./db";

// Settings kept in the database so the owner can change them in the panel.
export type NewsletterSettings = { enabled: boolean; percent: number; delay: number };

export async function newsletterSettings(): Promise<NewsletterSettings> {
  let rows: Record<string, unknown>[] = [];
  try {
    rows = await sql("select key, value from settings where key like 'newsletter_%'");
  } catch {
    // database not available: popup stays off
    return { enabled: false, percent: 10, delay: 15 };
  }
  const m = new Map(rows.map((r) => [String(r.key), String(r.value)]));
  const percent = Number(m.get("newsletter_percent") ?? 10);
  const delay = Number(m.get("newsletter_delay") ?? 15);
  return {
    enabled: (m.get("newsletter_enabled") ?? "1") === "1",
    percent: Number.isInteger(percent) && percent >= 1 && percent <= 50 ? percent : 10,
    delay: Number.isInteger(delay) && delay >= 3 && delay <= 120 ? delay : 15,
  };
}

export async function saveNewsletterSettings(s: NewsletterSettings) {
  for (const [k, v] of [["newsletter_enabled", s.enabled ? "1" : "0"], ["newsletter_percent", String(s.percent)], ["newsletter_delay", String(s.delay)]]) {
    await sql("insert into settings (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]);
  }
}

// No 0/O/1/I so a code read from an email can be typed without guessing.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(8));
  return `ECLAT-${Array.from(b, (x) => ALPHABET[x % ALPHABET.length]).join("")}`;
}

export const normCode = (v: unknown) => (typeof v === "string" ? v.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24) : "");

// A coupon is free when it was never redeemed and no other unpaid order holds it
// (a hold lasts 2 hours, enough for Mollie's payment window).
export async function findCoupon(code: string): Promise<{ code: string; percent: number } | null> {
  if (!code) return null;
  const rows = await sql(
    `select code, percent from coupons where code = $1 and redeemed_at is null
       and (reserved_ref is null or reserved_at < now() - interval '2 hours')`,
    [code],
  );
  return rows[0] ? { code: String(rows[0].code), percent: Number(rows[0].percent) } : null;
}

// Atomically puts a hold on the coupon for this order. False if someone else got there first.
export async function reserveCoupon(code: string, ref: string) {
  const rows = await sql(
    `update coupons set reserved_ref = $2, reserved_at = now()
      where code = $1 and redeemed_at is null and (reserved_ref is null or reserved_at < now() - interval '2 hours') returning code`,
    [code, ref],
  );
  return !!rows[0];
}

export const releaseCoupon = (ref: string) =>
  sql("update coupons set reserved_ref = null, reserved_at = null where reserved_ref = $1 and redeemed_at is null", [ref]);

export const redeemCoupon = (code: string, ref: string) =>
  sql("update coupons set redeemed_at = now(), redeemed_ref = $2 where code = $1 and redeemed_at is null", [code, ref]);

export const discountFor = (subtotal: number, percent: number) => Math.round(subtotal * percent) / 100;
