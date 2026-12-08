import type { Metadata } from "next";
import { dicts, catHref, homeHref, SITE, type Lang } from "@/lib/i18n";
import { categories, ETSY_SHOP, INSTAGRAM, products, type Category } from "@/lib/products";
import { Accent } from "./Accent";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Reveal } from "./motion";
import { Gifting, Instagram, Night, Perks, Review, Story } from "./Sections";
import { ProductGrid } from "./Shop";

const other = (lang: Lang): Lang => (lang === "en" ? "nl" : "en");

export function homeMetadata(lang: Lang): Metadata {
  const d = dicts[lang];
  return {
    title: d.meta.title,
    description: d.meta.description,
    alternates: {
      canonical: `${SITE}${homeHref(d)}`,
      languages: { en: `${SITE}/`, nl: `${SITE}/nl/`, "x-default": `${SITE}/` },
    },
    openGraph: {
      type: "website",
      siteName: "Éclat by Sev",
      title: d.meta.title,
      description: d.meta.description,
      url: `${SITE}${homeHref(d)}`,
      images: [{ url: `${SITE}/img/sunburst-necklace.jpg`, alt: "Sunburst necklace with crystal rays" }],
      locale: lang === "en" ? "en_GB" : "nl_NL",
    },
    twitter: { card: "summary_large_image" },
  };
}

export function categoryMetadata(lang: Lang, c: Category): Metadata {
  const d = dicts[lang];
  const t = d.cat[c];
  return {
    title: t.title,
    description: t.description,
    alternates: {
      canonical: `${SITE}${catHref(d, c)}`,
      languages: { en: `${SITE}${catHref(dicts.en, c)}`, nl: `${SITE}${catHref(dicts.nl, c)}`, "x-default": `${SITE}${catHref(dicts.en, c)}` },
    },
    openGraph: {
      type: "website",
      siteName: "Éclat by Sev",
      title: t.title,
      description: t.description,
      url: `${SITE}${catHref(d, c)}`,
      images: [{ url: `${SITE}/img/${products.find((p) => p.category === c)?.slug}.jpg` }],
      locale: lang === "en" ? "en_GB" : "nl_NL",
    },
    twitter: { card: "summary_large_image" },
  };
}

export function HomePage({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE}/#org`,
        name: "Éclat by Sev",
        url: SITE,
        logo: `${SITE}/img/logo.png`,
        email: "info@eclatbysev.com",
        sameAs: [INSTAGRAM, ETSY_SHOP],
      },
      { "@type": "WebSite", "@id": `${SITE}/#site`, url: SITE, name: "Éclat by Sev", publisher: { "@id": `${SITE}/#org` }, inLanguage: ["en", "nl"] },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Header lang={lang} altHref={homeHref(dicts[other(lang)])} />
      <main id="top">
        <Hero lang={lang} />
        <Perks lang={lang} />
        <section className="band" id="shop">
          <div className="wrap">
            <ProductGrid
              lang={lang}
              filters
              head={
                <Reveal>
                  <h2><Accent text={d.shop.title} /></h2>
                  <p>{d.shop.intro}</p>
                </Reveal>
              }
            />
            <Reveal className="more">
              <p className="cat-links">
                {d.shop.byCat} <a href={catHref(d, "necklaces")}>{d.catName.necklaces.toLowerCase()}</a>,{" "}
                <a href={catHref(d, "rings")}>{d.catName.rings.toLowerCase()}</a> {d.shop.and}{" "}
                <a href={catHref(d, "earrings")}>{d.catName.earrings.toLowerCase()}</a>
              </p>
              <a className="btn btn-quiet" href={ETSY_SHOP}>{d.shop.seeAll}</a>
            </Reveal>
          </div>
        </section>
        <Night lang={lang} />
        <Story lang={lang} />
        <Review lang={lang} />
        <Gifting lang={lang} />
        <Instagram lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}

export function CategoryPage({ lang, c }: { lang: Lang; c: Category }) {
  const d = dicts[lang];
  const t = d.cat[c];
  const rest = categories.filter((x) => x !== c);
  return (
    <>
      <Header lang={lang} current={c} altHref={catHref(dicts[other(lang)], c)} />
      <main>
        <div className="wrap">
          <nav className="crumbs" aria-label={d.nav.breadcrumb}>
            <ol>
              <li><a href={homeHref(d)}>{d.nav.home}</a></li>
              <li aria-current="page">{d.catName[c]}</li>
            </ol>
          </nav>
          <section className="cat-hero">
            <Reveal y={12}><p className="lede">{t.lede}</p></Reveal>
            <Reveal delay={0.08}><h1><Accent text={t.h1} /></h1></Reveal>
            <Reveal delay={0.16} y={16} className="intro">
              {t.intro.map((p) => <p key={p}>{p}</p>)}
            </Reveal>
            <Reveal delay={0.24} y={10}>
              <nav className="cat-nav" aria-label={d.nav.categories}>
                {categories.map((x) => (
                  <a key={x} className="chip" href={catHref(d, x)} aria-current={x === c ? "page" : undefined}>
                    <b>{d.catName[x]}</b>
                    <span>{products.filter((p) => p.category === x).length}</span>
                  </a>
                ))}
              </nav>
            </Reveal>
          </section>
        </div>
        <section className="band" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <ProductGrid lang={lang} only={c} />
            <Reveal className="more">
              <p className="cat-links">
                {d.shop.also} <a href={catHref(d, rest[0])}>{d.catName[rest[0]].toLowerCase()}</a> {d.shop.and}{" "}
                <a href={catHref(d, rest[1])}>{d.catName[rest[1]].toLowerCase()}</a>
              </p>
              <a className="btn btn-quiet" href={ETSY_SHOP}>{d.shop.seeAll}</a>
            </Reveal>
          </div>
        </section>
        <Perks lang={lang} />
        <Gifting lang={lang} id="gift" tight />
      </main>
      <Footer lang={lang} />
    </>
  );
}
