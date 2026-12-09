"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { login, logout, requireAdmin, type LoginResult } from "@/lib/admin-auth";
import { logEvent, sql } from "@/lib/db";
import { CARRIERS, sendOrderConfirmation, sendShippedEmail } from "@/lib/email";
import { getOrder, toOrder, type Status } from "@/lib/orders";
import { findProduct } from "@/lib/shop";
import { saveNewsletterSettings } from "@/lib/coupons";

// Every action checks the session itself: Server Actions are reachable by direct POST.

export async function loginAction(_: LoginResult, form: FormData): Promise<LoginResult> {
  const r = await login(String(form.get("password") ?? ""));
  if (r.error) return r;
  redirect("/admin/");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login/");
}

const s = (form: FormData, k: string, max = 200) => String(form.get(k) ?? "").trim().slice(0, max);

function done(ref: string, msg: string): never {
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${encodeURIComponent(ref)}/?ok=${encodeURIComponent(msg)}`);
}

// Moves an order one step along: paid → packing → delivered (shipping has its own action).
const NEXT: Partial<Record<Status, Status[]>> = {
  paid: ["packing", "refunded"],
  packing: ["paid", "refunded"],
  shipped: ["delivered", "refunded"],
  delivered: ["refunded"],
};
const LABEL: Partial<Record<Status, string>> = { packing: "Paketleniyor", paid: "Yeni", delivered: "Teslim edildi", refunded: "İade edildi" };

export async function setStatusAction(form: FormData) {
  await requireAdmin();
  const ref = s(form, "ref", 40);
  const to = s(form, "to", 20) as Status;
  const o = await getOrder(ref);
  if (!o || !NEXT[o.status]?.includes(to)) done(ref, "Bu durum değişikliği yapılamadı");
  await sql("update orders set status = $2, updated_at = now() where ref = $1 and status = $3", [ref, to, o.status]);
  if (to === "refunded") {
    // Put the pieces back on the shelf.
    for (const i of o.items) await sql("update stock set qty = qty + $2, updated_at = now() where slug = $1 and qty is not null", [i.slug, i.qty]);
  }
  await logEvent("status", `${ref}: ${LABEL[to] ?? to}`, ref);
  done(ref, `Durum: ${LABEL[to] ?? to}`);
}

export async function shipAction(form: FormData) {
  await requireAdmin();
  const ref = s(form, "ref", 40);
  const carrier = s(form, "carrier", 20);
  const tracking = s(form, "tracking", 60).replace(/\s+/g, "").toUpperCase();
  const notify = form.get("notify") === "on";
  if (!(CARRIERS as readonly string[]).includes(carrier) && carrier !== "Diğer") done(ref, "Kargo firması seç");
  const rows = await sql(
    `update orders set status = 'shipped', carrier = $2, tracking = nullif($3, ''), shipped_at = coalesce(shipped_at, now()), updated_at = now()
     where ref = $1 and status in ('paid', 'packing', 'shipped') returning *`,
    [ref, carrier, tracking],
  );
  if (!rows[0]) done(ref, "Bu sipariş kargolanamaz");
  const o = toOrder(rows[0]);
  await logEvent("status", `${ref}: kargoya verildi${tracking ? ` (${carrier} ${tracking})` : ""}`, ref);
  let msg = "Kargoya verildi";
  if (notify) {
    try {
      const sent = await sendShippedEmail(o);
      if (sent) {
        await sql("update orders set ship_sent_at = now() where id = $1", [o.id]);
        await logEvent("mail", `Kargo e-postası gönderildi: ${o.customer.email}`, ref);
        msg += ", müşteriye e-posta gitti";
      } else msg += ". E-posta gönderilmedi: Resend henüz bağlı değil";
    } catch (e) {
      console.error("[ship mail]", e);
      msg += ". E-posta gönderilemedi, sonra tekrar dene";
    }
  }
  done(ref, msg);
}

export async function resendConfirmationAction(form: FormData) {
  await requireAdmin();
  const ref = s(form, "ref", 40);
  const o = await getOrder(ref);
  if (!o || o.status === "pending") done(ref, "Önce ödeme tamamlanmalı");
  // redirect() works by throwing, so it stays outside the try.
  let sent: boolean | null;
  try {
    sent = await sendOrderConfirmation(o);
  } catch (e) {
    console.error("[confirm mail]", e);
    sent = null;
  }
  if (sent === null) done(ref, "E-posta gönderilemedi");
  if (!sent) done(ref, "Resend henüz bağlı değil, e-posta gönderilmedi");
  await sql("update orders set confirm_sent_at = now() where id = $1", [o.id]);
  await logEvent("mail", `Onay e-postası tekrar gönderildi: ${o.customer.email}`, ref);
  done(ref, "Onay e-postası gönderildi");
}

export async function noteAction(form: FormData) {
  await requireAdmin();
  const ref = s(form, "ref", 40);
  await sql("update orders set note = nullif($2, ''), updated_at = now() where ref = $1", [ref, s(form, "note", 2000)]);
  done(ref, "Not kaydedildi");
}

export async function stockAction(form: FormData) {
  await requireAdmin();
  const slug = s(form, "slug", 60);
  const p = findProduct(slug);
  if (!p) redirect("/admin/products/");
  const raw = s(form, "qty", 6);
  const qty = raw === "" ? null : Math.max(0, Math.min(9999, Math.floor(Number(raw)) || 0));
  const active = form.get("active") === "on";
  await sql(
    `insert into stock (slug, qty, active) values ($1, $2, $3)
     on conflict (slug) do update set qty = excluded.qty, active = excluded.active, updated_at = now()`,
    [slug, qty, active],
  );
  await logEvent("stock", `${p.name}: stok ${qty ?? "sayılmıyor"}${active ? "" : ", satışa kapalı"}`);
  revalidatePath("/admin", "layout");
  redirect(`/admin/products/?ok=${encodeURIComponent(`${p.name} kaydedildi`)}#${slug}`);
}

export async function newsletterSettingsAction(form: FormData) {
  await requireAdmin();
  const percent = Math.floor(Number(s(form, "percent", 3)));
  const delay = Math.floor(Number(s(form, "delay", 4)));
  if (!(percent >= 1 && percent <= 50) || !(delay >= 3 && delay <= 120)) {
    redirect(`/admin/newsletter/?ok=${encodeURIComponent("İndirim 1-50 arası, bekleme 3-120 sn arası olmalı: yapılamadı")}`);
  }
  await saveNewsletterSettings({ enabled: form.get("enabled") === "on", percent, delay });
  await logEvent("settings", `Bülten ayarı: %${percent} kupon, ${delay} sn, ${form.get("enabled") === "on" ? "açık" : "kapalı"}`);
  revalidatePath("/admin", "layout");
  redirect(`/admin/newsletter/?ok=${encodeURIComponent("Ayarlar kaydedildi (daha önce verilmiş kuponlar eski oranda kalır)")}`);
}
