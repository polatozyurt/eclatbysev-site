import { sql } from "@/lib/db";
import { sendPasswordReset } from "@/lib/email";
import { randomToken, sha256 } from "@/lib/passwords";
import { guardJson, limited } from "@/lib/security";
import { normEmail } from "@/lib/validate";

// Always answers "ok", so the form can't be used to find out who has an account.
export async function POST(req: Request) {
  const b = await guardJson(req, "forgot", 5, 3600);
  if (b instanceof Response) return b;
  const email = normEmail(b.email);
  const lang = b.lang === "nl" ? "nl" : "en";
  try {
    const row = email ? (await sql("select id from customers where email = $1", [email]))[0] : null;
    if (row && !(await limited(`forgot-acct:${email}`, 3, 3600))) {
      const token = randomToken();
      await sql("delete from password_resets where customer_id = $1 or expires_at < now()", [row.id]);
      await sql("insert into password_resets (token_hash, customer_id, expires_at) values ($1, $2, now() + interval '1 hour')", [await sha256(token), row.id]);
      const origin = process.env.SITE_URL ?? new URL(req.url).origin;
      await sendPasswordReset(email, lang, `${origin}${lang === "nl" ? "/nl" : ""}/account/?reset=${token}`);
    }
  } catch (e) {
    console.error("[forgot]", e);
  }
  return Response.json({ ok: true });
}
