import { newsletterSettings } from "@/lib/coupons";
import { sql } from "@/lib/db";
import { sendNewsletterConfirm } from "@/lib/email";
import { randomToken } from "@/lib/passwords";
import { guardJson, limited } from "@/lib/security";
import { normEmail, validEmail } from "@/lib/validate";

// What the popup needs to know: is it on, how long to wait, how much the code is worth.
export async function GET() {
  const s = await newsletterSettings();
  return Response.json(s, { headers: { "Cache-Control": "public, max-age=60" } });
}

// Double opt-in: the address is stored as "pending" and nothing else happens until the
// owner of the mailbox clicks the link in the confirmation email.
export async function POST(req: Request) {
  const b = await guardJson(req, "newsletter", 8, 3600);
  if (b instanceof Response) return b;
  const ok = Response.json({ ok: true });
  // Bots fill every field; people never see this one.
  if (typeof b.website === "string" && b.website) return ok;
  const email = normEmail(b.email);
  const lang = b.lang === "nl" ? "nl" : "en";
  if (!validEmail(email)) return Response.json({ error: "email" }, { status: 400 });
  if (b.consent !== true) return Response.json({ error: "consent" }, { status: 400 });
  const s = await newsletterSettings();
  if (!s.enabled) return Response.json({ error: "off" }, { status: 503 });
  // Never more than 3 emails a day to one address, whoever asks.
  if (await limited(`newsletter-mail:${email}`, 3, 86400)) return ok;
  try {
    const existing = (await sql("select status, confirm_token, unsub_token from subscribers where email = $1", [email]))[0];
    // Already confirmed: say the same thing, send nothing (no enumeration, no coupon farming).
    if (existing?.status === "confirmed") return ok;
    const confirm = existing?.status === "pending" ? String(existing.confirm_token) : randomToken(24);
    const unsub = existing ? String(existing.unsub_token) : randomToken(24);
    await sql(
      `insert into subscribers (email, lang, status, confirm_token, unsub_token) values ($1, $2, 'pending', $3, $4)
       on conflict (email) do update set lang = excluded.lang, status = 'pending', confirm_token = excluded.confirm_token, consent_at = now(), unsubscribed_at = null`,
      [email, lang, confirm, unsub],
    );
    const origin = process.env.SITE_URL ?? new URL(req.url).origin;
    const base = `${origin}${lang === "nl" ? "/nl" : ""}/newsletter`;
    await sendNewsletterConfirm(email, lang, s.percent, `${base}/?confirm=${confirm}`, `${base}/?unsubscribe=${unsub}`);
  } catch (e) {
    console.error("[newsletter]", e);
    return Response.json({ error: "server" }, { status: 502 });
  }
  return ok;
}
