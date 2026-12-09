"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { dicts, catHref, homeHref, type Lang } from "@/lib/i18n";
import { acct } from "@/lib/account-i18n";
import { SHOP_OPEN } from "@/lib/shop";
import { categories, ETSY_SHOP, type Category } from "@/lib/products";
import { CartButton, CartDrawer } from "./cart";

// Announcement band that drifts slowly, then the sticky header that tightens on scroll.
export function Header({ lang, current, altHref }: { lang: Lang; current?: Category; altHref: string }) {
  const d = dicts[lang];
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const items = d.notice.split(" · ");
  const run = [...items, ...items, ...items];

  return (
    <>
      <div className="notice">
        <p className="sr-only">{d.notice}</p>
        <div className="marquee" aria-hidden="true">
          {[0, 1].map((k) => (
            <div className="track" key={k}>
              {run.map((t, i) => (
                <span key={i}>
                  {t}
                  <i>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <header className={scrolled ? "scrolled" : undefined}>
        <div className="wrap bar">
          <nav aria-label={d.nav.main}>
            {categories.map((c) => (
              <a key={c} href={catHref(d, c)} aria-current={current === c ? "page" : undefined}>
                {d.catName[c]}
              </a>
            ))}
            <a href={`${homeHref(d)}#story`}>{d.nav.story}</a>
          </nav>
          <a className="logo" href={homeHref(d)} aria-label="Éclat by Sev, home">
            <Image src="/img/logo.png" alt="Éclat by Sev" width={371} height={218} priority />
          </a>
          <div className="end">
            <a className="lang" href={altHref} hrefLang={d.switchLang.hreflang} lang={d.switchLang.hreflang} aria-label={d.switchLang.aria}>
              {d.switchLang.label}
            </a>
            <a className="btn btn-primary" href={ETSY_SHOP}>
              {d.shopOnEtsy}
            </a>
            {SHOP_OPEN && <a className="acct-link" href={`${d.base}/account/`}>{acct[lang].account}</a>}
            <CartButton lang={lang} />
          </div>
        </div>
      </header>
      <CartDrawer lang={lang} />
    </>
  );
}
