"use client";

import { useEffect, useState } from "react";
import { acct, fill } from "@/lib/account-i18n";
import { dicts, homeHref, type Lang } from "@/lib/i18n";
import { post } from "./Account";
import { COUPON_KEY } from "./NewsletterPopup";

// Landing page for the links in newsletter emails. The link only shows a button; the
// change is made by a POST, so mail scanners that open links can't subscribe or unsubscribe anyone.
export function NewsletterPage({ lang }: { lang: Lang }) {
  const t = acct[lang].nl;
  const d = dicts[lang];
  const [mode, setMode] = useState<"confirm" | "unsub" | "none">("none");
  const [token, setToken] = useState("");
  const [result, setResult] = useState<{ code: string | null; percent: number } | "unsub" | "error" | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const c = q.get("confirm"), u = q.get("unsubscribe");
    if (c) { setMode("confirm"); setToken(c); } else if (u) { setMode("unsub"); setToken(u); } else setMode("none");
    if (c || u) history.replaceState(null, "", location.pathname);
  }, []);

  const run = async () => {
    setBusy(true);
    const r = await post(mode === "confirm" ? "/api/newsletter/confirm/" : "/api/newsletter/unsubscribe/", { token });
    setBusy(false);
    if (!r.ok) return setResult("error");
    if (mode === "unsub") return setResult("unsub");
    const code = (r.data.code as string | null) ?? null;
    if (code) { try { localStorage.setItem(COUPON_KEY, code); } catch {} }
    setResult({ code, percent: Number(r.data.percent) });
  };

  const back = <a className="btn btn-quiet" href={homeHref(d)}>{t.shop}</a>;
  return (
    <div className="acct narrow">
      {result === "error" || mode === "none" ? (
        <><h1>{t.errToken}</h1>{back}</>
      ) : result === "unsub" ? (
        <><h1>{t.unsubDone}</h1>{back}</>
      ) : result ? (
        <>
          <h1>{t.confirmedTitle}</h1>
          {result.code ? (
            <>
              <p>{fill(t.confirmedText, { pct: result.percent })}</p>
              <p className="coupon-code">{result.code}</p>
              <p>{t.useCode}</p>
            </>
          ) : <p>{t.confirmedNoCode}</p>}
          {back}
        </>
      ) : mode === "confirm" ? (
        <><h1>{t.confirmTitle}</h1><p>{t.confirmText}</p><button className="btn btn-primary" onClick={run} disabled={busy}>{t.confirmBtn}</button></>
      ) : (
        <><h1>{t.unsubTitle}</h1><p>{t.unsubText}</p><button className="btn btn-primary" onClick={run} disabled={busy}>{t.unsubBtn}</button></>
      )}
    </div>
  );
}
