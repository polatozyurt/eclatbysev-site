"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Fragment, useEffect, useState, type FormEvent } from "react";
import { dicts, homeHref, type Lang } from "@/lib/i18n";
import { ETSY_SHOP } from "@/lib/products";
import { acct, fill } from "@/lib/account-i18n";
import { COUNTRIES, PAYMENT_KEY, eur, findProduct, shippingFor } from "@/lib/shop";
import { loadMe, post, type Addr, type Me } from "./Account";
import { COUPON_KEY } from "./NewsletterPopup";
import { useCart } from "./cart";
import { EASE } from "./motion";

type Form = { firstName: string; lastName: string; email: string; phone: string; street: string; postal: string; city: string; country: string };
const EMPTY: Form = { firstName: "", lastName: "", email: "", phone: "", street: "", postal: "", city: "", country: "NL" };
const FORM_KEY = "eclat-checkout-form";

function Summary({ lang, country, coupon }: { lang: Lang; country: string; coupon: { code: string; percent: number } | null }) {
  const d = dicts[lang];
  const { lines, subtotal } = useCart();
  const ship = shippingFor(country);
  const discount = coupon ? Math.round(subtotal * coupon.percent) / 100 : 0;
  return (
    <aside className="summary">
      <h2>{d.checkout.summary}</h2>
      <ul className="lines">
        {lines.map((l) => {
          const p = findProduct(l.slug)!;
          return (
            <li key={l.slug}>
              <div className="thumb"><Image src={`/img/${p.slug}.jpg`} alt="" fill sizes="72px" /></div>
              <div className="info"><span className="cat">{d.catOne[p.category]}</span><b>{p.name}</b><span className="small">× {l.qty}</span></div>
              <div className="end"><span>{eur(p.price * l.qty)}</span></div>
            </li>
          );
        })}
      </ul>
      <div className="row"><span>{d.cart.subtotal}</span><span>{eur(subtotal)}</span></div>
      {discount > 0 && <div className="row"><span>{acct[lang].co.discount} ({coupon!.code})</span><span>−{eur(discount)}</span></div>}
      <div className="row"><span>{d.cart.shipping}</span><span>{ship === 0 ? (lang === "nl" ? "Gratis" : "Free") : eur(ship)}</span></div>
      <div className="row total"><span>{d.cart.total}</span><b>{eur(subtotal - discount + ship)}</b></div>
      <p className="methods">{d.checkout.methods}</p>
    </aside>
  );
}

export function CheckoutForm({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  const t = d.checkout;
  const { enabled, lines, setQty } = useCart();
  const [f, setF] = useState<Form>(EMPTY);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Form | "terms", string>>>({});
  const [alert, setAlert] = useState("");
  const [busy, setBusy] = useState(false);
  const ac = acct[lang].co;
  const [me, setMe] = useState<Me | null>(null);
  const [saveAddr, setSaveAddr] = useState(false);
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [codeErr, setCodeErr] = useState("");

  const applyCode = async (code: string) => {
    setCodeErr("");
    const r = await post("/api/coupon/", { code });
    if (r.ok) { setCoupon({ code: String(r.data.code), percent: Number(r.data.percent) }); setCodeInput(""); }
    else { setCoupon(null); setCodeErr(ac.errCode); }
  };

  // Logged in? Then prefill from the account. A code from the newsletter email is applied automatically.
  useEffect(() => {
    loadMe().then((m) => {
      if (!m) return;
      setMe(m);
      const a = m.addresses.find((x) => x.isDefault) ?? m.addresses[0];
      setF((x) => ({
        ...x,
        email: x.email || m.customer.email,
        firstName: x.firstName || a?.firstName || m.customer.firstName,
        lastName: x.lastName || a?.lastName || m.customer.lastName,
        ...(a && !x.street ? { phone: a.phone, street: a.street, postal: a.postal, city: a.city, country: a.country } : {}),
      }));
    });
    try {
      const c = localStorage.getItem(COUPON_KEY);
      if (c) post("/api/coupon/", { code: c }).then((r) => {
        if (r.ok) setCoupon({ code: String(r.data.code), percent: Number(r.data.percent) });
        else localStorage.removeItem(COUPON_KEY);
      });
    } catch {}
  }, []);

  const pick = (id: string) => {
    const a = me?.addresses.find((x) => String(x.id) === id) as Addr | undefined;
    if (!a) return;
    setF((x) => ({ ...x, firstName: a.firstName, lastName: a.lastName, phone: a.phone, street: a.street, postal: a.postal, city: a.city, country: a.country }));
    setSaveAddr(false);
  };

  // Remember what was typed, so a failed payment doesn't mean typing it all again.
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(FORM_KEY) ?? "null");
      if (saved) setF({ ...EMPTY, ...saved });
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try { sessionStorage.setItem(FORM_KEY, JSON.stringify(f)); } catch {}
  }, [restored, f]);

  if (!enabled) {
    return (
      <div className="thanks">
        <h1>{t.title}</h1>
        <p>{t.errOff}</p>
        <div className="ctas"><a className="btn btn-primary" href={ETSY_SHOP}>{d.shopOnEtsy}</a><a className="btn btn-quiet" href={homeHref(d)}>{t.back}</a></div>
      </div>
    );
  }

  const set = (k: keyof Form) => (e: { target: { value: string } }) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const validate = () => {
    const e: typeof errors = {};
    (["firstName", "lastName", "street", "postal", "city"] as const).forEach((k) => { if (!f[k].trim()) e[k] = t.errField; });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = t.errEmail;
    if (!terms) e.terms = t.errTerms;
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(`f-${first}`)?.focus();
    return !first;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setAlert("");
    if (!lines.length) return setAlert(t.errEmpty);
    if (!validate()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/checkout/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, lines, customer: f, terms, coupon: coupon?.code, saveAddress: !!me && saveAddr }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.error === "stock" && typeof data.slug === "string") {
        setQty(data.slug, 0);
        setAlert(t.errStock.replace("{name}", findProduct(data.slug)?.name ?? ""));
        setBusy(false);
        return;
      }
      if (data.error === "coupon") {
        setCoupon(null);
        try { localStorage.removeItem(COUPON_KEY); } catch {}
        setAlert(ac.errCode);
        setBusy(false);
        return;
      }
      if (!res.ok || !data.checkoutUrl) {
        setAlert(data.error === "off" ? t.errOff : t.errServer);
        setBusy(false);
        return;
      }
      try { localStorage.setItem(PAYMENT_KEY, JSON.stringify({ id: data.id, ref: data.ref })); } catch {}
      location.href = data.checkoutUrl;
    } catch {
      setAlert(t.errServer);
      setBusy(false);
    }
  };

  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, full = false) => (
    <div className={`field${full ? " full" : ""}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      <input id={`f-${k}`} name={k} value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `e-${k}` : undefined} {...props} />
      {errors[k] && <span className="err" id={`e-${k}`}>{errors[k]}</span>}
    </div>
  );

  return (
    <div className="co">
      <motion.form noValidate onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <p className="lede">{t.lede}</p>
        <h1>{t.title}</h1>
        {alert && <div className="alert" role="alert">{alert}</div>}
        <p className="small muted acct-line">
          {me ? fill(ac.loggedAs, { email: me.customer.email }) : <a href={`${d.base}/account/`} target="_blank" rel="noopener">{ac.logIn}</a>}
        </p>
        <fieldset>
          <legend>{t.contact}</legend>
          <div className="fields">
            {field("firstName", t.firstName, { autoComplete: "given-name" })}
            {field("lastName", t.lastName, { autoComplete: "family-name" })}
            {field("email", t.email, { type: "email", autoComplete: "email", inputMode: "email" }, true)}
            {field("phone", t.phone, { type: "tel", autoComplete: "tel" }, true)}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t.delivery}</legend>
          {me && me.addresses.length > 0 && (
            <div className="field" style={{ marginBottom: 14 }}>
              <label htmlFor="f-saved">{ac.prefill}</label>
              <select id="f-saved" defaultValue="" onChange={(e) => pick(e.target.value)}>
                <option value="">{ac.newAddress}</option>
                {me.addresses.map((a) => <option key={a.id} value={a.id}>{a.firstName} {a.lastName}, {a.street}, {a.city}</option>)}
              </select>
            </div>
          )}
          <div className="fields">
            {field("street", t.street, { autoComplete: "street-address" }, true)}
            {field("postal", t.postal, { autoComplete: "postal-code" })}
            {field("city", t.city, { autoComplete: "address-level2" })}
            <div className="field full">
              <label htmlFor="f-country">{t.country}</label>
              <select id="f-country" value={f.country} onChange={set("country")} autoComplete="country">
                {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c[lang]}</option>)}
              </select>
            </div>
          </div>
        </fieldset>
        {me && (
          <label className="check" style={{ marginBottom: 14 }}>
            <input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} />
            <span>{ac.saveAddress}</span>
          </label>
        )}
        <fieldset>
          <legend>{ac.code}</legend>
          {coupon ? (
            <p className="coupon-on">{fill(ac.applied, { pct: coupon.percent })} <b>{coupon.code}</b> <button type="button" className="linklike" onClick={() => { setCoupon(null); try { localStorage.removeItem(COUPON_KEY); } catch {} }}>{ac.remove}</button></p>
          ) : (
            <div className="coupon-row">
              <div className="field">
                <label htmlFor="f-coupon" className="sr-only">{ac.code}</label>
                <input id="f-coupon" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={!!codeErr}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (codeInput.trim()) applyCode(codeInput); } }} />
              </div>
              <button type="button" className="btn btn-quiet" onClick={() => codeInput.trim() && applyCode(codeInput)}>{ac.apply}</button>
            </div>
          )}
          {codeErr && <span className="err">{codeErr}</span>}
        </fieldset>
        <label className="check">
          <input id="f-terms" type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setErrors((x) => ({ ...x, terms: undefined })); }} aria-invalid={!!errors.terms} />
          <span>
            {t.terms.split("{terms}").map((part, i, a) => (
              <Fragment key={i}>{part}{i < a.length - 1 && <a href={lang === "en" ? "/terms/" : "/nl/voorwaarden/"} target="_blank" rel="noopener">{t.termsLink}</a>}</Fragment>
            ))}
          </span>
        </label>
        {errors.terms && <span className="err">{errors.terms}</span>}
        <button className="btn btn-primary wide" style={{ marginTop: 24 }} disabled={busy || !lines.length}>{busy ? t.paying : t.pay}</button>
      </motion.form>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12, ease: EASE }}>
        {lines.length ? <Summary lang={lang} country={f.country} coupon={coupon} /> : <div className="summary"><p>{t.errEmpty}</p><a className="btn btn-quiet" href={homeHref(d)}>{t.back}</a></div>}
      </motion.div>
    </div>
  );
}

type State = "loading" | "paid" | "open" | "failed" | "unknown";

export function Thanks({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  const t = d.thanks;
  const { clear } = useCart();
  const [state, setState] = useState<State>("loading");
  const [ref, setRef] = useState("");

  useEffect(() => {
    let saved: { id?: string; ref?: string } | null = null;
    try { saved = JSON.parse(localStorage.getItem(PAYMENT_KEY) ?? "null"); } catch {}
    const urlRef = new URLSearchParams(location.search).get("ref") ?? "";
    if (!saved?.id || (urlRef && saved.ref !== urlRef)) { setState("unknown"); return; }
    setRef(saved.ref ?? "");
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const check = async () => {
      tries++;
      const res = await fetch(`/api/checkout/status/?id=${encodeURIComponent(saved!.id!)}`).catch(() => null);
      const data = res?.ok ? await res.json() : null;
      const s = data?.status as string | undefined;
      if (s === "paid" || s === "authorized") {
        setState("paid");
        clear();
        try { sessionStorage.removeItem(FORM_KEY); } catch {}
      } else if (s === "failed" || s === "canceled" || s === "expired") setState("failed");
      else if (s === "open" || s === "pending") {
        setState("open");
        if (tries < 40) timer = setTimeout(check, 3000);
      } else setState("unknown");
    };
    check();
    return () => clearTimeout(timer);
  }, [clear]);

  const copy = { paid: [t.paid, t.paidText], open: [t.open, t.openText], failed: [t.failed, t.failedText], unknown: [t.unknown, t.unknownText], loading: ["", ""] }[state];
  return (
    <div className="thanks" aria-live="polite">
      {state === "loading" ? (
        <p>…</p>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
          {state === "paid" && (
            <svg className="seal" viewBox="0 0 84 84" aria-hidden="true">
              <motion.circle cx="42" cy="42" r="38" fill="none" stroke="currentColor" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: EASE }} />
              <motion.path d="M27 43l10 10 20-22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.8, ease: EASE }} />
            </svg>
          )}
          {ref && <p className="ref">{t.order} {ref}</p>}
          <h1>{copy[0]}</h1>
          <p>{copy[1]}</p>
          <div className="ctas">
            {(state === "failed" || state === "unknown") && <a className="btn btn-primary" href={`${d.base}/checkout/`}>{t.tryAgain}</a>}
            <a className="btn btn-quiet" href={homeHref(d)}>{t.home}</a>
          </div>
        </motion.div>
      )}
    </div>
  );
}
