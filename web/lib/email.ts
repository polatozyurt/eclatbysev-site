import "server-only";
import { SITE, type Lang } from "./i18n";
import { eur } from "./shop";
import type { Order } from "./orders";

// Customer emails go out through Resend (https://resend.com/docs/api-reference/emails/send-email).
// RESEND_API_KEY is a Cloudflare secret; without it, emails are skipped and logged.
// MAIL_FROM must be on a domain verified in Resend. ADMIN_EMAIL (optional)
// gets a short notice for every paid order.

const FROM = () => process.env.MAIL_FROM ?? "Éclat by Sev <orders@eclatbysev.com>";
export const mailConfigured = () => !!process.env.RESEND_API_KEY;

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function send(to: string, subject: string, html: string, text: string, replyTo?: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[mail skipped, no RESEND_API_KEY] ${subject}`);
    // Local development only: print the body so links (reset, confirm) can be followed without a mail account.
    if (process.env.NODE_ENV !== "production") console.log(`[dev mail to ${to}]\n${text}`);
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
    order: "Order", discount: "Discount", shipping: "Shipping", total: "Total", free: "Free", to: "Delivery address",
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
    order: "Bestelling", discount: "Korting", shipping: "Verzending", total: "Totaal", free: "Gratis", to: "Bezorgadres",
    bye: "Vragen? Beantwoord gewoon deze e-mail.\n\nLiefs,\nSev",
  },
};

export function layout(body: string) {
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
${o.discount > 0 ? `<tr><td style="padding:6px 0;color:#6f665b">${c.discount}${o.couponCode ? ` (${esc(o.couponCode)})` : ""}</td><td align="right" style="color:#6f665b">−${eur(o.discount)}</td></tr>` : ""}
<tr><td style="padding:6px 0;color:#6f665b">${c.shipping}</td><td align="right" style="color:#6f665b">${o.shipping ? eur(o.shipping) : c.free}</td></tr>
<tr><td style="padding:6px 0"><b>${c.total}</b></td><td align="right"><b>${eur(o.total)}</b></td></tr></table>
<p style="font-size:14px;color:#6f665b;margin:0 0 18px"><b style="color:#1c1915">${c.to}</b><br>${esc(o.customer.firstName)} ${esc(o.customer.lastName)}<br>${esc(o.customer.street)}<br>${esc(o.customer.postal)} ${esc(o.customer.city)}, ${esc(o.customer.country)}</p>`;
}

const textSummary = (o: Order) =>
  o.items.map((i) => `${i.name} × ${i.qty}  ${eur(i.price * i.qty)}`).join("\n") + `${o.discount > 0 ? `\n${copy[o.lang].discount}: −${eur(o.discount)}` : ""}\n${copy[o.lang].total}: ${eur(o.total)}`;

export const paras = (s: string) => s.split("\n\n").map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");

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

// ---- accounts and newsletter ------------------------------------------------

const acct = {
  en: {
    resetSubject: "Reset your Éclat by Sev password",
    resetBody: "Someone (hopefully you) asked to reset the password for your account. This link works for one hour and only once.",
    resetBtn: "Choose a new password",
    resetIgnore: "Didn't ask for this? Ignore this email, your password stays the same.",
    confirmSubject: "Please confirm your subscription",
    confirmBody: (pct: number) => `Thank you for joining the Éclat by Sev newsletter. Confirm your email address and we'll send your ${pct}% welcome code straight away.`,
    confirmBtn: "Confirm my subscription",
    confirmIgnore: "Didn't sign up? Ignore this email and you won't hear from us.",
    welcomeSubject: (pct: number) => `Your ${pct}% welcome code`,
    welcomeBody: (pct: number) => `You're in, welcome. Here is your ${pct}% off code for your first order. It works once, on the pieces (not on shipping).`,
    welcomeHow: "Enter it at checkout, or just tap the button.",
    shop: "Shop now",
    unsub: "Unsubscribe",
    bye: "Warmly,\nSev",
    hi: "Hi,",
  },
  nl: {
    resetSubject: "Stel je wachtwoord van Éclat by Sev opnieuw in",
    resetBody: "Iemand (hopelijk jij) vroeg om het wachtwoord van je account opnieuw in te stellen. Deze link werkt één uur en maar één keer.",
    resetBtn: "Kies een nieuw wachtwoord",
    resetIgnore: "Niet aangevraagd? Negeer deze e-mail, je wachtwoord blijft hetzelfde.",
    confirmSubject: "Bevestig je inschrijving",
    confirmBody: (pct: number) => `Fijn dat je je aanmeldt voor de nieuwsbrief van Éclat by Sev. Bevestig je e-mailadres en je ontvangt direct je welkomstcode van ${pct}%.`,
    confirmBtn: "Bevestig mijn inschrijving",
    confirmIgnore: "Niet aangemeld? Negeer deze e-mail, dan hoor je niets van ons.",
    welcomeSubject: (pct: number) => `Je welkomstcode van ${pct}%`,
    welcomeBody: (pct: number) => `Je bent erbij, welkom. Hier is je code voor ${pct}% korting op je eerste bestelling. Hij werkt één keer, op de sieraden (niet op verzendkosten).`,
    welcomeHow: "Vul hem in bij het afrekenen, of tik gewoon op de knop.",
    shop: "Naar de winkel",
    unsub: "Uitschrijven",
    bye: "Liefs,\nSev",
    hi: "Hoi,",
  },
};

const button = (href: string, label: string) =>
  `<p><a href="${href}" style="display:inline-block;background:#1c1915;color:#fff;padding:12px 22px;text-decoration:none;letter-spacing:.12em;text-transform:uppercase;font-size:12px">${esc(label)}</a></p>`;

export async function sendPasswordReset(to: string, lang: Lang, link: string) {
  const c = acct[lang];
  const html = layout(`<p>${c.hi}</p><p>${c.resetBody}</p>${button(link, c.resetBtn)}<p style="color:#6f665b;font-size:13px">${c.resetIgnore}</p>`);
  return send(to, c.resetSubject, html, `${c.resetBody}\n\n${link}\n\n${c.resetIgnore}`);
}

export async function sendNewsletterConfirm(to: string, lang: Lang, pct: number, link: string, unsub: string) {
  const c = acct[lang];
  const html = layout(`<p>${c.hi}</p><p>${c.confirmBody(pct)}</p>${button(link, c.confirmBtn)}<p style="color:#6f665b;font-size:13px">${c.confirmIgnore}<br><a href="${unsub}" style="color:#6f665b">${c.unsub}</a></p>`);
  return send(to, c.confirmSubject, html, `${c.confirmBody(pct)}\n\n${link}\n\n${c.confirmIgnore}\n${c.unsub}: ${unsub}`);
}

export async function sendWelcomeCoupon(to: string, lang: Lang, pct: number, code: string, unsub: string) {
  const c = acct[lang];
  const shop = `${SITE}${lang === "nl" ? "/nl" : ""}/`;
  const html = layout(`<p>${c.hi}</p><p>${c.welcomeBody(pct)}</p><p style="text-align:center;margin:24px 0"><span style="display:inline-block;border:1px dashed #9a7a3a;padding:14px 26px;font:600 22px/1 ui-monospace,Menlo,monospace;letter-spacing:.12em">${esc(code)}</span></p><p>${c.welcomeHow}</p>${button(shop, c.shop)}${paras(c.bye)}<p style="color:#6f665b;font-size:13px"><a href="${unsub}" style="color:#6f665b">${c.unsub}</a></p>`);
  return send(to, c.welcomeSubject(pct), html, `${c.welcomeBody(pct)}\n\n${code}\n\n${c.welcomeHow} ${shop}\n\n${c.bye}\n\n${c.unsub}: ${unsub}`);
}
