import Image from "next/image";
import { acct } from "@/lib/account-i18n";
import { dicts, catHref, homeHref, type Lang } from "@/lib/i18n";
import { legalHref } from "@/lib/legal";
import { SHOP_OPEN } from "@/lib/shop";
import { categories, ETSY_SHOP, INSTAGRAM } from "@/lib/products";

export function Footer({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  const f = d.footer;
  return (
    <footer>
      <div className="wrap">
        <div className="cols">
          <div>
            <Image src="/img/logo.png" alt="Éclat by Sev" width={371} height={218} />
            <p className="about">{f.about}</p>
          </div>
          <div>
            <h4>{f.shop}</h4>
            <ul>
              {categories.map((c) => (
                <li key={c}>
                  <a href={catHref(d, c)}>{d.catName[c]}</a>
                </li>
              ))}
              <li><a href={ETSY_SHOP}>{f.allEtsy}</a></li>
            </ul>
          </div>
          <div>
            <h4>{f.brand}</h4>
            <ul>
              <li><a href={`${homeHref(d)}#story`}>{d.nav.story}</a></li>
              <li><a href={`${homeHref(d)}#gifting`}>{f.gifting}</a></li>
              <li><a href={legalHref(lang, "shipping")}>{f.shipping}</a></li>
              <li><a href={legalHref(lang, "terms")}>{f.terms}</a></li>
              <li><a href={legalHref(lang, "privacy")}>{f.privacy}</a></li>
              {SHOP_OPEN && <li><a href={`${d.base}/account/`}>{acct[lang].account}</a></li>}
            </ul>
          </div>
          <div>
            <h4>{f.follow}</h4>
            <ul>
              <li><a href={INSTAGRAM}>Instagram</a></li>
              <li><a href={ETSY_SHOP}>Etsy</a></li>
            </ul>
          </div>
        </div>
        <div className="legal">
          <span>© 2026 Éclat by Sev</span>
          <span>{SHOP_OPEN ? f.legalOpen : f.legal}</span>
        </div>
      </div>
    </footer>
  );
}
