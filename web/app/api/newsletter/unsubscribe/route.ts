import { sql } from "@/lib/db";
import { guardJson } from "@/lib/security";

export async function POST(req: Request) {
  const b = await guardJson(req, "newsletter-unsub", 20, 600);
  if (b instanceof Response) return b;
  const token = typeof b.token === "string" ? b.token.slice(0, 80) : "";
  const rows = await sql("update subscribers set status = 'unsubscribed', unsubscribed_at = now() where unsub_token = $1 returning id", [token]);
  return rows[0] ? Response.json({ ok: true }) : Response.json({ error: "token" }, { status: 400 });
}
