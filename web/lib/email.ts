import "server-only";
import { SITE } from "./i18n";
import { eur } from "./shop";
import type { Order } from "./orders";

// Customer emails go out through Resend (https://resend.com/docs/api-reference/emails/send-email).
// RESEND_API_KEY is a Cloudflare secret; without it, emails are skipped and logged.
// MAIL_FROM must be on a domain verified in Resend. ADMIN_EMAIL (optional)
// gets a short notice for every paid order.

const FROM = () => process.env.MAIL_FROM ?? "Éclat by Sev <orders@eclatbysev.com>";
export const mailConfigured = () => !!process.env.RESEND_API_KEY;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function send(to: string, subject: string, html: string, text: string, replyTo?: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail skipped, no RESEND_API_KEY] ${subject}`);
    return false;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM(), to: [to], subject, html, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return true;
}

export const CARRIERS = ["PostNL", "DHL", "DPD", "GLS", "UPS"] as const;

export function trackingUrl(o: Pick<Order, "carrier" | "tracking" | "customer">) {
  const t = encodeURIComponent(o.tracking ?? "");
  if (!t) return null;
  switch (o.carrier) {
    case "PostNL": return `https://jouw.postnl.nl/track-and-trace/${t}-${o.customer.country}-${encodeURIComponent(o.customer.postal.replace(/\s/g, ""))}`;
    case "DHL": return `https://www.dhl.com/nl-en/home/tracking.html?tracking-id=${t}`;
    case "DPD": return `https://tracking.dpd.de/status/en_US/parcel/${t}`;
    case "GLS": return `https://gls-group.com/track/${t}`;
    case "UPS": return `https://www.ups.com/track?tracknum=${t}`;
    default: return null;
  }
}

const copy = {
  en: {
    confirmSubject: (ref: string) => `Your Éclat by Sev order ${ref}`,
    hi: (n: string) => `Hi ${n},`,
    confirm: "Thank you for your order. Sev will pack it in a gift box with a little surprise, and you'll get another email as soon as it ships.",
    shipSubject: (ref: string) => `Your order ${ref} is on its way`,
    ship: "Good news: your order has left Utrecht.",
    track: "Track your parcel",
    code: "Tracking code",
    order: "Order", shipping: "Shipping", total: "Total", free: "Free", to: "Delivery address",
    bye: "Questions? Just reply to this email.\n\nWarmly,\nSev",
  },
  nl: {
    confirmSubject: (ref: string) => `Je bestelling bij Éclat by Sev ${ref}`,
    hi: (n: string) => `Hoi ${n},`,
    confirm: "Dankjewel voor je bestelling. Sev verpakt hem in een cadeaudoosje met een kleine verrassing, en je krijgt nog een e-mail zodra hij verzonden is.",
    shipSubject: (ref: string) => `Je bestelling ${ref} is onderweg`,
    ship: "Goed nieuws: je bestelling heeft Utrecht verlaten.",
    track: "Volg je pakket",
    code: "Trackingcode",
    order: "Bestelling", shipping: "Verzending", total: "Totaal", free: "Gratis", to: "Bezorgadres",
    bye: "Vragen? Beantwoord gewoon deze e-mail.\n\nLiefs,\nSev",
  },
};

function layout(body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f2ea;font-family:Georgia,serif;color:#1c1915">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #ebe4d8">
<tr><td style="padding:28px 32px 8px;font-size:26px;letter-spacing:.02em"><a href="${SITE}" style="color:#1c1915;text-decoration:none">Éclat <span style="color:#9a7a3a;font-style:italic">by Sev</span></a></td></tr>
<tr><td style="padding:8px 32px 32px;font:15px/1.6 -apple-system,Segoe UI,Helvetica,Arial,sans-serif">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

function summary(o: Order) {
  const c = copy[o.lang];
  const rows = o.items
    .map((i) => `<tr><td style="padding:6px 0">${esc(i.name)} × ${i.qty}</td><td align="right">${eur(i.price * i.qty)}</td></tr>`)
    .join("");
  return `<table role="presentation" width="100%" style="border-top:1px solid #ebe4d8;border-bottom:1px solid #ebe4d8;margin:18px 0;font-size:14px">${rows}
<tr><td style="padding:6px 0;color:#6f665b">${c.shipping}</td><td align="right" style="color:#6f665b">${o.shipping ? eur(o.shipping) : c.free}</td></tr>
<tr><td style="padding:6px 0"><b>${c.total}</b></td><td align="right"><b>${eur(o.total)}</b></td></tr></table>
<p style="font-size:14px;color:#6f665b;margin:0 0 18px"><b style="color:#1c1915">${c.to}</b><br>${esc(o.customer.firstName)} ${esc(o.customer.lastName)}<br>${esc(o.customer.street)}<br>${esc(o.customer.postal)} ${esc(o.customer.city)}, ${esc(o.customer.country)}</p>`;
}

const textSummary = (o: Order) =>
  o.items.map((i) => `${i.name} × ${i.qty}  ${eur(i.price * i.qty)}`).join("\n") + `\n${copy[o.lang].total}: ${eur(o.total)}`;

const paras = (s: string) => s.split("\n\n").map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");

export async function sendOrderConfirmation(o: Order) {
  const c = copy[o.lang];
  const html = layout(`<p>${esc(c.hi(o.customer.firstName))}</p><p>${c.confirm}</p><p style="color:#9a7a3a;font-size:13px;letter-spacing:.1em;text-transform:uppercase;margin:24px 0 0">${c.order} ${o.ref}</p>${summary(o)}${paras(c.bye)}`);
  const text = `${c.hi(o.customer.firstName)}\n\n${c.confirm}\n\n${c.order} ${o.ref}\n${textSummary(o)}\n\n${c.bye}`;
  return send(o.customer.email, c.confirmSubject(o.ref), html, text, process.env.ADMIN_EMAIL);
}

export async function sendShippedEmail(o: Order) {
  const c = copy[o.lang];
  const url = trackingUrl(o);
  const trackHtml = o.tracking
    ? `<p>${c.code}: <b>${esc(o.tracking)}</b>${o.carrier ? ` (${esc(o.carrier)})` : ""}</p>${url ? `<p><a href="${url}" style="display:inline-block;background:#1c1915;color:#fff;padding:12px 22px;text-decoration:none;letter-spacing:.12em;text-transform:uppercase;font-size:12px">${c.track}</a></p>` : ""}`
    : "";
  const html = layout(`<p>${esc(c.hi(o.customer.firstName))}</p><p>${c.ship}</p>${trackHtml}<p style="color:#9a7a3a;font-size:13px;letter-spacing:.1em;text-transform:uppercase;margin:24px 0 0">${c.order} ${o.ref}</p>${summary(o)}${paras(c.bye)}`);
  const text = `${c.hi(o.customer.firstName)}\n\n${c.ship}\n${o.tracking ? `${c.code}: ${o.tracking}${url ? `\n${url}` : ""}\n` : ""}\n${c.order} ${o.ref}\n${textSummary(o)}\n\n${c.bye}`;
  return send(o.customer.email, c.shipSubject(o.ref), html, text, process.env.ADMIN_EMAIL);
}

export async function sendOwnerNotice(o: Order) {
  const to = process.env.ADMIN_EMAIL;
  if (!to) return false;
  const url = `${process.env.SITE_URL ?? SITE}/admin/orders/${o.ref}/`;
  const html = layout(`<p><b>Yeni sipariş: ${o.ref}</b> · ${eur(o.total)}</p>${summary(o)}<p><a href="${url}">Panelde aç</a></p>`);
  return send(to, `Yeni sipariş ${o.ref} · ${eur(o.total)}`, html, `Yeni sipariş ${o.ref}\n${textSummary(o)}\n${url}`);
}
