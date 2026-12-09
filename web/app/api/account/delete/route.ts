import { currentCustomer, endSession } from "@/lib/customers";
import { sql } from "@/lib/db";
import { verifyPassword } from "@/lib/passwords";
import { guardJson, limited, security } from "@/lib/security";

// Right to erasure: removes the account, saved addresses and sessions. Orders stay (the tax
// authority requires 7 years) but are unlinked from the account.
export async function POST(req: Request) {
  const b = await guardJson(req, "account-delete", 10, 3600);
  if (b instanceof Response) return b;
  const c = await currentCustomer().catch(() => null);
  if (!c) return Response.json({ error: "auth" }, { status: 401 });
  if (await limited(`login-acct:${c.email}`, 8, 900)) return Response.json({ error: "locked" }, { status: 429 });
  const row = (await sql("select pw_hash from customers where id = $1", [c.id]))[0];
  if (!row || typeof b.password !== "string" || !(await verifyPassword(b.password.slice(0, 200), String(row.pw_hash)))) return Response.json({ error: "wrong" }, { status: 401 });
  await sql("update orders set customer_id = null where customer_id = $1", [c.id]);
  await sql("delete from customers where id = $1", [c.id]);
  await endSession();
  await security(`Müşteri hesabını sildi (müşteri ${c.id})`);
  return Response.json({ ok: true });
}
