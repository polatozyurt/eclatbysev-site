"use client";

import { Fragment, useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { acct, fill } from "@/lib/account-i18n";
import { dicts, homeHref, type Lang } from "@/lib/i18n";
import { COUNTRIES, eur } from "@/lib/shop";

export type Me = {
  customer: { id: number; email: string; firstName: string; lastName: string };
  addresses: Addr[];
  orders: { ref: string; status: string; total: number; createdAt: string; items: string[] }[];
};
export type Addr = { id: number; firstName: string; lastName: string; phone: string; street: string; postal: string; city: string; country: string; isDefault: boolean };

export async function post(url: string, body: unknown) {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data } as { ok: boolean; status: number; data: Record<string, unknown> };
  } catch {
    return { ok: false, status: 0, data: {} as Record<string, unknown> };
  }
}

export const loadMe = async (): Promise<Me | null> => {
  try {
    const res = await fetch("/api/account/me/", { cache: "no-store" });
    const d = await res.json();
    return d.customer ? (d as Me) : null;
  } catch {
    return null;
  }
};

type View = "login" | "signup" | "forgot" | "reset";
const EMPTY_ADDR = { firstName: "", lastName: "", phone: "", street: "", postal: "", city: "", country: "NL" };

export function Account({ lang }: { lang: Lang }) {
  const t = acct[lang];
  const d = dicts[lang];
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [view, setView] = useState<View>("login");
  const [token, setToken] = useState("");
  const [note, setNote] = useState("");

  const refresh = useCallback(async () => setMe(await loadMe()), []);
  useEffect(() => {
    const r = new URLSearchParams(location.search).get("reset");
    if (r) {
      setToken(r);
      setView("reset");
      history.replaceState(null, "", location.pathname); // keep the token out of the address bar and history
    }
    refresh();
  }, [refresh]);

  if (me === undefined) return <div className="acct"><p>…</p></div>;
  if (me) return <Dashboard lang={lang} me={me} refresh={refresh} />;

  const go = (v: View) => (e: { preventDefault(): void }) => { e.preventDefault(); setNote(""); setView(v); };
  return (
    <div className="acct narrow">
      <p className="lede">{t.lede}</p>
      <h1>{view === "forgot" ? t.forgotTitle : view === "reset" ? t.resetTitle : view === "signup" ? t.signup : t.login}</h1>
      {note && <div className="ok-note" role="status">{note}</div>}
      {view === "login" && <LoginForm lang={lang} onDone={refresh} />}
      {view === "signup" && <SignupForm lang={lang} onDone={refresh} />}
      {view === "forgot" && <ForgotForm lang={lang} />}
      {view === "reset" && <ResetForm lang={lang} token={token} onDone={() => { setNote(t.resetDone); setView("login"); }} />}
      <div className="alt">
        {view === "login" && <>
          <a href="#" onClick={go("forgot")}>{t.forgot}</a>
          <span>{t.haveNo} <a href="#" onClick={go("signup")}>{t.signup}</a></span>
        </>}
        {view === "signup" && <span>{t.haveYes} <a href="#" onClick={go("login")}>{t.login}</a></span>}
        {(view === "forgot" || view === "reset") && <a href="#" onClick={go("login")}>{t.back}</a>}
      </div>
      <p className="small muted">{t.guestNote} <a href={homeHref(d)}>{d.checkout.back}</a></p>
    </div>
  );
}

function Field({ id, label, error, ...props }: { id: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...props} />
      {error && <span className="err" id={`${id}-e`}>{error}</span>}
    </div>
  );
}

function useForm(lang: Lang) {
  const t = acct[lang];
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState("");
  const errMsg = (e: unknown, status: number) =>
    e === "wrong" ? t.errWrong : e === "locked" || status === 429 ? t.errLocked : e === "exists" ? t.errExists : e === "token" ? t.errToken : e === "password" ? t.errPassword : e === "full" ? t.errFull : t.errServer;
  return { busy, setBusy, alert, setAlert, errMsg };
}

const Alert = ({ children }: { children: ReactNode }) => (children ? <div className="alert" role="alert">{children}</div> : null);

function LoginForm({ lang, onDone }: { lang: Lang; onDone: () => void }) {
  const t = acct[lang];
  const f = useForm(lang);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    f.setBusy(true); f.setAlert("");
    const r = await post("/api/account/login/", { email: fd.get("email"), password: fd.get("password") });
    if (r.ok) return onDone();
    f.setAlert(f.errMsg(r.data.error, r.status)); f.setBusy(false);
  };
  return (
    <form onSubmit={submit}>
      <Alert>{f.alert}</Alert>
      <div className="fields one">
        <Field id="email" type="email" label={t.email} autoComplete="email" required />
        <Field id="password" type="password" label={t.password} autoComplete="current-password" required />
      </div>
      <button className="btn btn-primary wide" disabled={f.busy}>{t.login}</button>
    </form>
  );
}

function SignupForm({ lang, onDone }: { lang: Lang; onDone: () => void }) {
  const t = acct[lang];
  const f = useForm(lang);
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const privacy = lang === "nl" ? "/nl/privacy/" : "/privacy/";
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = Object.fromEntries(fd) as Record<string, string>;
    const x: Record<string, string> = {};
    if (!v.firstName.trim()) x.firstName = t.errField;
    if (!v.lastName.trim()) x.lastName = t.errField;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) x.email = t.errEmail;
    if (v.password.length < 10) x.password = t.errPassword;
    if (!consent) x.consent = t.errConsent;
    setErr(x);
    if (Object.keys(x).length) return;
    f.setBusy(true); f.setAlert("");
    const r = await post("/api/account/signup/", { ...v, consent });
    if (r.ok) return onDone();
    f.setAlert(f.errMsg(r.data.error, r.status)); f.setBusy(false);
  };
  return (
    <form onSubmit={submit} noValidate>
      <Alert>{f.alert}</Alert>
      <div className="fields">
        <Field id="firstName" label={t.firstName} autoComplete="given-name" error={err.firstName} />
        <Field id="lastName" label={t.lastName} autoComplete="family-name" error={err.lastName} />
        <div className="full"><Field id="email" type="email" label={t.email} autoComplete="email" error={err.email} /></div>
        <div className="full"><Field id="password" type="password" label={t.newPassword} autoComplete="new-password" maxLength={200} error={err.password} /><span className="small muted">{t.passwordHint}</span></div>
      </div>
      <label className="check" style={{ margin: "18px 0 8px" }}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={!!err.consent} />
        <span>{t.consent.split("{privacy}").map((p, i, a) => <Fragment key={i}>{p}{i < a.length - 1 && <a href={privacy} target="_blank" rel="noopener">{t.privacyLink}</a>}</Fragment>)}</span>
      </label>
      {err.consent && <span className="err">{err.consent}</span>}
      <button className="btn btn-primary wide" style={{ marginTop: 16 }} disabled={f.busy}>{t.signup}</button>
    </form>
  );
}

function ForgotForm({ lang }: { lang: Lang }) {
  const t = acct[lang];
  const f = useForm(lang);
  const [done, setDone] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    f.setBusy(true); f.setAlert("");
    const r = await post("/api/account/forgot/", { email: new FormData(e.currentTarget).get("email"), lang });
    if (r.ok) setDone(true); else f.setAlert(f.errMsg(r.data.error, r.status));
    f.setBusy(false);
  };
  if (done) return <div className="ok-note" role="status">{t.forgotDone}</div>;
  return (
    <form onSubmit={submit}>
      <p>{t.forgotText}</p>
      <Alert>{f.alert}</Alert>
      <Field id="email" type="email" label={t.email} autoComplete="email" required />
      <button className="btn btn-primary wide" style={{ marginTop: 16 }} disabled={f.busy}>{t.sendLink}</button>
    </form>
  );
}

function ResetForm({ lang, token, onDone }: { lang: Lang; token: string; onDone: () => void }) {
  const t = acct[lang];
  const f = useForm(lang);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    f.setBusy(true); f.setAlert("");
    const r = await post("/api/account/reset/", { token, password: new FormData(e.currentTarget).get("password") });
    if (r.ok) return onDone();
    f.setAlert(f.errMsg(r.data.error, r.status)); f.setBusy(false);
  };
  return (
    <form onSubmit={submit}>
      <Alert>{f.alert}</Alert>
      <Field id="password" type="password" label={t.newPassword} autoComplete="new-password" minLength={10} maxLength={200} required />
      <span className="small muted">{t.passwordHint}</span>
      <button className="btn btn-primary wide" style={{ marginTop: 16 }} disabled={f.busy}>{t.resetSave}</button>
    </form>
  );
}

export function AddressForm({ lang, initial, onSave, onCancel, error }: { lang: Lang; initial?: Partial<typeof EMPTY_ADDR>; onSave: (a: typeof EMPTY_ADDR) => Promise<void>; onCancel: () => void; error?: string }) {
  const t = acct[lang];
  const [a, setA] = useState({ ...EMPTY_ADDR, ...initial });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof a) => (e: { target: { value: string } }) => setA((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const x: Record<string, string> = {};
    (["firstName", "lastName", "street", "postal", "city"] as const).forEach((k) => { if (!a[k].trim()) x[k] = t.errField; });
    setErr(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    await onSave(a);
    setBusy(false);
  };
  return (
    <form className="addr-form" onSubmit={submit} noValidate>
      <Alert>{error}</Alert>
      <div className="fields">
        <Field id="a-firstName" label={t.firstName} value={a.firstName} onChange={set("firstName")} autoComplete="given-name" error={err.firstName} />
        <Field id="a-lastName" label={t.lastName} value={a.lastName} onChange={set("lastName")} autoComplete="family-name" error={err.lastName} />
        <div className="full"><Field id="a-street" label={t.street} value={a.street} onChange={set("street")} autoComplete="street-address" error={err.street} /></div>
        <Field id="a-postal" label={t.postal} value={a.postal} onChange={set("postal")} autoComplete="postal-code" error={err.postal} />
        <Field id="a-city" label={t.city} value={a.city} onChange={set("city")} autoComplete="address-level2" error={err.city} />
        <div className="field full">
          <label htmlFor="a-country">{t.country}</label>
          <select id="a-country" value={a.country} onChange={set("country")} autoComplete="country">
            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c[lang]}</option>)}
          </select>
        </div>
        <div className="full"><Field id="a-phone" type="tel" label={t.phone} value={a.phone} onChange={set("phone")} autoComplete="tel" /></div>
      </div>
      <div className="row-btns">
        <button className="btn btn-primary" disabled={busy}>{t.save}</button>
        <button type="button" className="btn btn-quiet" onClick={onCancel}>{t.cancel}</button>
      </div>
    </form>
  );
}

function Dashboard({ lang, me, refresh }: { lang: Lang; me: Me; refresh: () => Promise<void> }) {
  const t = acct[lang];
  const d = dicts[lang];
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [error, setError] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [delErr, setDelErr] = useState("");
  const country = (c: string) => COUNTRIES.find((x) => x.code === c)?.[lang] ?? c;

  const act = async (body: Record<string, unknown>) => {
    setError("");
    const r = await post("/api/account/addresses/", body);
    if (!r.ok) { setError(r.data.error === "full" ? t.errFull : t.errServer); return false; }
    await refresh();
    return true;
  };
  const logout = async () => { await post("/api/account/logout/", {}); await refresh(); };
  const del = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const r = await post("/api/account/delete/", { password: new FormData(e.currentTarget).get("password") });
    if (r.ok) await refresh(); else setDelErr(r.data.error === "wrong" ? t.errWrong : t.errServer);
  };

  return (
    <div className="acct">
      <p className="lede">{t.title}</p>
      <h1>{fill(t.hi, { name: me.customer.firstName || me.customer.email })}</h1>
      <p className="muted">{me.customer.email} · <button className="linklike" onClick={logout}>{t.logout}</button></p>

      <section>
        <h2>{t.addresses}</h2>
        {error && <div className="alert" role="alert">{error}</div>}
        {!me.addresses.length && editing !== "new" && <p className="muted">{t.noAddresses}</p>}
        <ul className="addr-list">
          {me.addresses.map((a) => (
            <li key={a.id}>
              {editing === a.id ? (
                <AddressForm lang={lang} initial={a} onCancel={() => setEditing(null)} onSave={async (v) => { if (await act({ action: "update", id: a.id, address: v })) setEditing(null); }} />
              ) : (
                <>
                  <address>
                    <b>{a.firstName} {a.lastName}</b>{a.isDefault && <em className="tag">{t.isDefault}</em>}<br />
                    {a.street}<br />{a.postal} {a.city}, {country(a.country)}{a.phone && <><br />{a.phone}</>}
                  </address>
                  <div className="row-btns">
                    <button className="linklike" onClick={() => setEditing(a.id)}>{t.editAddress}</button>
                    {!a.isDefault && <button className="linklike" onClick={() => act({ action: "default", id: a.id })}>{t.makeDefault}</button>}
                    <button className="linklike" onClick={() => act({ action: "delete", id: a.id })}>{t.remove}</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
        {editing === "new" ? (
          <AddressForm lang={lang} initial={{ firstName: me.customer.firstName, lastName: me.customer.lastName }} onCancel={() => setEditing(null)} onSave={async (v) => { if (await act({ action: "add", address: v })) setEditing(null); }} />
        ) : (
          <button className="btn btn-quiet" onClick={() => setEditing("new")}>{t.addAddress}</button>
        )}
      </section>

      <section>
        <h2>{t.orders}</h2>
        {!me.orders.length ? <p className="muted">{t.noOrders}</p> : (
          <ul className="orders">
            {me.orders.map((o) => (
              <li key={o.ref}>
                <div><b>{o.ref}</b> <span className="muted">· {new Date(o.createdAt).toLocaleDateString(lang === "nl" ? "nl-NL" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</span></div>
                <div className="small">{o.items.join(", ")}</div>
                <div><span className="tag">{t.status[o.status] ?? o.status}</span> {eur(o.total)}</div>
              </li>
            ))}
          </ul>
        )}
        <a className="btn btn-quiet" href={homeHref(d)} style={{ marginTop: 12 }}>{d.checkout.back}</a>
      </section>

      <section>
        <h2>{t.deleteTitle}</h2>
        {!showDelete ? (
          <button className="linklike" onClick={() => setShowDelete(true)}>{t.deleteBtn}</button>
        ) : (
          <form onSubmit={del}>
            <p className="small muted">{t.deleteText}</p>
            <Alert>{delErr}</Alert>
            <Field id="password" type="password" label={t.deleteConfirm} autoComplete="current-password" required />
            <button className="btn btn-quiet" style={{ marginTop: 12 }}>{t.deleteBtn}</button>
          </form>
        )}
      </section>
    </div>
  );
}
