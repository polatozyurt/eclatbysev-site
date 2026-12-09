import { sql } from "@/lib/db";
import { startSession } from "@/lib/customers";
import { hashPassword, passwordOk } from "@/lib/passwords";
import { guardJson, security } from "@/lib/security";
import { normEmail, str, validEmail } from "@/lib/validate";

export async function POST(req: Request) {
  const b = await guardJson(req, "signup", 5, 3600);
  if (b instanceof Response) return b;
  const email = normEmail(b.email);
  const firstName = str(b.firstName, 60);
  const lastName = str(b.lastName, 60);
  if (!validEmail(email)) return Response.json({ error: "email" }, { status: 400 });
  if (!passwordOk(b.password)) return Response.json({ error: "password" }, { status: 400 });
  if (b.consent !== true) return Response.json({ error: "consent" }, { status: 400 });
  if (/[<>\u0000-\u001f]/.test(firstName + lastName)) return Response.json({ error: "invalid" }, { status: 400 });
  try {
    const hash = await hashPassword(b.password);
    const rows = await sql("insert into customers (email, first_name, last_name, pw_hash) values ($1, $2, $3, $4) on conflict (email) do nothing returning id", [email, firstName, lastName, hash]);
    if (!rows[0]) return Response.json({ error: "exists" }, { status: 409 });
    await startSession(Number(rows[0].id));
    return Response.json({ ok: true });
  } catch (e) {
    console.error("[signup]", e);
    await security("Kayıt hatası");
    return Response.json({ error: "server" }, { status: 500 });
  }
}
