import { sql } from "@/lib/db";
import { hashPassword, passwordOk, sha256 } from "@/lib/passwords";
import { guardJson, security } from "@/lib/security";

export async function POST(req: Request) {
  const b = await guardJson(req, "reset", 10, 3600);
  if (b instanceof Response) return b;
  const token = typeof b.token === "string" ? b.token.slice(0, 100) : "";
  if (!passwordOk(b.password)) return Response.json({ error: "password" }, { status: 400 });
  // Deleting the row is the claim: a token works once.
  const rows = await sql("delete from password_resets where token_hash = $1 and expires_at > now() returning customer_id", [await sha256(token)]);
  if (!rows[0]) return Response.json({ error: "token" }, { status: 400 });
  const id = rows[0].customer_id;
  await sql("update customers set pw_hash = $2 where id = $1", [id, await hashPassword(b.password)]);
  await sql("delete from customer_sessions where customer_id = $1", [id]); // log out everywhere
  await security(`Müşteri şifresini sıfırladı (müşteri ${id})`);
  return Response.json({ ok: true });
}
