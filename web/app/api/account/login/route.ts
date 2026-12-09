import { sql } from "@/lib/db";
import { startSession } from "@/lib/customers";
import { dummyVerify, verifyPassword } from "@/lib/passwords";
import { clientIp, guardJson, limited, security } from "@/lib/security";
import { normEmail } from "@/lib/validate";

export async function POST(req: Request) {
  const b = await guardJson(req, "login", 15, 900);
  if (b instanceof Response) return b;
  const email = normEmail(b.email);
  const password = typeof b.password === "string" ? b.password.slice(0, 200) : "";
  if (!email || !password) return Response.json({ error: "invalid" }, { status: 400 });
  // Also limited per account, so a botnet can't guess one customer's password from many IPs.
  if (await limited(`login-acct:${email}`, 8, 900)) {
    await security(`Müşteri girişi kilitli, çok fazla deneme (${email})`);
    return Response.json({ error: "locked" }, { status: 429, headers: { "Retry-After": "900" } });
  }
  const row = (await sql("select id, pw_hash from customers where email = $1", [email]))[0];
  const ok = row ? await verifyPassword(password, String(row.pw_hash)) : (await dummyVerify(password), false);
  if (!ok) {
    await security(`Müşteri girişi başarısız (IP ${clientIp(req.headers)})`);
    return Response.json({ error: "wrong" }, { status: 401 });
  }
  await startSession(Number(row.id));
  return Response.json({ ok: true });
}
