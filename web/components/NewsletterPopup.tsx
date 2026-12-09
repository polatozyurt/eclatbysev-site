"use client";

import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { acct, fill } from "@/lib/account-i18n";
import type { Lang } from "@/lib/i18n";
import { post } from "./Account";

// Newsletter popup. Waits a while after you arrive, shows once per browser (also after
// "no thanks"), never on checkout, account or newsletter pages. Double opt-in: the coupon
// is emailed only after the address is confirmed.
const KEY = "eclat-newsletter";
export const COUPON_KEY = "eclat-coupon";
const SKIP = /^\/(nl\/)?(checkout|account|newsletter)(\/|$)/;

export function NewsletterPopup({ lang }: { lang: Lang }) {
  const t = acct[lang].nl;
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [pct, setPct] = useState(10);
  const [state, setState] = useState<"form" | "done">("form");
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (SKIP.test(path)) return;
    try { if (localStorage.getItem(KEY)) return; } catch { return; }
    let timer: ReturnType<typeof setTimeout>;
    let dead = false;
    fetch("/api/newsletter/").then((r) => r.json()).then((s: { enabled: boolean; percent: number; delay: number }) => {
      if (dead || !s.enabled) return;
      setPct(s.percent);
      timer = setTimeout(() => {
        // a cart drawer or other dialog may be open: wait for the next visit rather than interrupt
        if (document.querySelector("[aria-modal=true]")) return;
        opener.current = document.activeElement;
        setOpen(true);
        try { localStorage.setItem(KEY, String(Date.now())); } catch {}
      }, s.delay * 1000);
    }).catch(() => {});
    return () => { dead = true; clearTimeout(timer); };
  }, [path]);

  const close = () => {
    setOpen(false);
    (opener.current as HTMLElement | null)?.focus?.();
  };

  useEffect(() => {
    if (!open) return;
    box.current?.querySelector<HTMLElement>("input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input:not([disabled])")].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError(t.errEmail);
    if (!consent) return setError(t.errConsent);
    setBusy(true); setError("");
    const r = await post("/api/newsletter/", { email, lang, consent: true, website: fd.get("website") });
    setBusy(false);
    if (r.ok) setState("done");
    else setError(r.data.error === "email" ? t.errEmail : t.errServer);
  };
  const privacy = lang === "nl" ? "/nl/privacy/" : "/privacy/";

  return (
    <div className="nl-back" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="nl-box" role="dialog" aria-modal="true" aria-labelledby="nl-title" ref={box}>
        <button className="nl-x" onClick={close} aria-label={t.close}>×</button>
        {state === "form" ? (
          <form onSubmit={submit} noValidate>
            <p className="lede">{t.kicker}</p>
            <h2 id="nl-title">{fill(t.title, { pct })}</h2>
            <p>{t.text}</p>
            {error && <div className="alert" role="alert">{error}</div>}
            <div className="field">
              <label htmlFor="nl-email" className="sr-only">{t.email}</label>
              <input id="nl-email" name="email" type="email" placeholder={t.email} autoComplete="email" inputMode="email" />
            </div>
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
            <label className="check" style={{ margin: "14px 0" }}>
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span className="small">{t.consent.split("{privacy}").map((p, i, a) => <Fragment key={i}>{p}{i < a.length - 1 && <a href={privacy} target="_blank" rel="noopener">{acct[lang].privacyLink}</a>}</Fragment>)}</span>
            </label>
            <button className="btn btn-primary wide" disabled={busy}>{busy ? t.sending : t.submit}</button>
            <button type="button" className="linklike nl-no" onClick={close}>{t.no}</button>
          </form>
        ) : (
          <div>
            <h2 id="nl-title">{t.doneTitle}</h2>
            <p>{fill(t.doneText, { pct })}</p>
            <button className="btn btn-primary" onClick={close}>{t.close}</button>
          </div>
        )}
      </div>
    </div>
  );
}
