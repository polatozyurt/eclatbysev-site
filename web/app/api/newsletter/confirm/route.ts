import { newCode, newsletterSettings } from "@/lib/coupons";
import { sql } from "@/lib/db";
import { sendWelcomeCoupon } from "@/lib/email";
import { guardJson } from "@/lib/security";

export async function POST(req: Request) {
  const b = await guardJson(req, "newsletter-confirm", 20, 600);
  if (b instanceof Response) return b;
  const token = typeof b.token === "string" ? b.token.slice(0, 80) : "";
  const rows = await sql(
    "update subscribers set status = 'confirmed', confirmed_at = coalesce(confirmed_at, now()) where confirm_token = $1 and status in ('pending', 'confirmed') returning email, lang, unsub_token",
    [token],
  );
  const sub = rows[0];
  if (!sub) return Response.json({ error: "token" }, { status: 400 });
  const email = String(sub.email);
  const lang = sub.lang === "nl" ? "nl" : "en";
  // One code per address, ever: unsubscribing and signing up again doesn't give a second one.
  const s = await newsletterSettings();
  let coupon = (await sql("select code, percent, redeemed_at from coupons where email = $1", [email]))[0];
  const fresh = !coupon;
  if (!coupon) {
    coupon = (await sql("insert into coupons (code, email, percent) values ($1, $2, $3) on conflict (email) do nothing returning code, percent, redeemed_at", [newCode(), email, s.percent]))[0]
      ?? (await sql("select code, percent, redeemed_at from coupons where email = $1", [email]))[0];
  }
  const code = String(coupon.code);
  const percent = Number(coupon.percent);
  if (fresh) {
    const origin = process.env.SITE_URL ?? new URL(req.url).origin;
    await sendWelcomeCoupon(email, lang, percent, code, `${origin}${lang === "nl" ? "/nl" : ""}/newsletter/?unsubscribe=${sub.unsub_token}`).catch((e) => console.error("[welcome mail]", e));
  }
  return Response.json({ ok: true, code: coupon.redeemed_at ? null : code, percent });
}
