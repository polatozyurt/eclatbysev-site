import "server-only";
import { cookies } from "next/headers";
import { sql } from "./db";
import { randomToken, sha256 } from "./passwords";
import type { Address } from "./validate";

// Customer accounts. A session is a random 256-bit token in an HttpOnly cookie; only its
// SHA-256 is stored, so a database leak does not hand out working sessions.
// Lax (not Strict) so a link from an email or Etsy still lands you logged in; writes are
// protected by the Origin check in each route.

const PROD = process.env.NODE_ENV === "production";
export const COOKIE = PROD ? "__Host-eclat_session" : "eclat_session";
const DAYS = 30;

export type Customer = { id: number; email: string; firstName: string; lastName: string };
export type SavedAddress = Address & { id: number; isDefault: boolean };

export const toCustomer = (r: Record<string, unknown>): Customer => ({
  id: Number(r.id), email: String(r.email), firstName: String(r.first_name ?? ""), lastName: String(r.last_name ?? ""),
});

export const toAddress = (r: Record<string, unknown>): SavedAddress => ({
  id: Number(r.id), firstName: String(r.first_name), lastName: String(r.last_name), phone: String(r.phone ?? ""),
  street: String(r.street), postal: String(r.postal), city: String(r.city), country: String(r.country), isDefault: !!r.is_default,
});

export async function startSession(customerId: number) {
  await sql("delete from customer_sessions where expires_at < now()");
  const token = randomToken();
  await sql("insert into customer_sessions (token_hash, customer_id, expires_at) values ($1, $2, now() + ($3 || ' days')::interval)", [await sha256(token), customerId, String(DAYS)]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: PROD, sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}

export async function endSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await sql("delete from customer_sessions where token_hash = $1", [await sha256(t)]).catch(() => {});
  jar.delete(COOKIE);
}

export async function currentCustomer(): Promise<Customer | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t || t.length > 100) return null;
  const rows = await sql(
    `select c.* from customer_sessions s join customers c on c.id = s.customer_id where s.token_hash = $1 and s.expires_at > now()`,
    [await sha256(t)],
  );
  return rows[0] ? toCustomer(rows[0]) : null;
}

export async function listAddresses(customerId: number) {
  const rows = await sql("select * from addresses where customer_id = $1 order by is_default desc, id", [customerId]);
  return rows.map(toAddress);
}

export const MAX_ADDRESSES = 10;

// Adds an address unless an identical one is already saved. Returns false when the book is full.
export async function saveAddress(customerId: number, a: Address, makeDefault = false) {
  const same = await sql(
    "select id from addresses where customer_id = $1 and lower(street) = lower($2) and lower(postal) = lower($3) and country = $4 and lower(last_name) = lower($5)",
    [customerId, a.street, a.postal, a.country, a.lastName],
  );
  if (same[0]) return Number(same[0].id);
  const [{ n }] = await sql("select count(*)::int as n from addresses where customer_id = $1", [customerId]);
  if (Number(n) >= MAX_ADDRESSES) return null;
  const first = Number(n) === 0;
  if (makeDefault && !first) await sql("update addresses set is_default = false where customer_id = $1", [customerId]);
  const rows = await sql(
    "insert into addresses (customer_id, first_name, last_name, phone, street, postal, city, country, is_default) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id",
    [customerId, a.firstName, a.lastName, a.phone, a.street, a.postal, a.city, a.country, first || makeDefault],
  );
  return Number(rows[0].id);
}
