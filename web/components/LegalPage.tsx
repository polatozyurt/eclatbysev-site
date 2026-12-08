import type { Metadata } from "next";
import { Fragment } from "react";
import { dicts, homeHref, SITE, type Lang } from "@/lib/i18n";
import { LEGAL_MAIL, legal, legalHref, type LegalKey } from "@/lib/legal";
import { Footer } from "./Footer";
import { Header } from "./Header";

const other = (lang: Lang): Lang => (lang === "en" ? "nl" : "en");

export function legalMetadata(lang: Lang, k: LegalKey): Metadata {
  const doc = legal[lang][k];
  const en = `${SITE}${legalHref("en", k)}`;
  const nl = `${SITE}${legalHref("nl", k)}`;
  return {
    title: `${doc.title} · Éclat by Sev`,
    description: doc.description,
    alternates: { canonical: lang === "en" ? en : nl, languages: { en, nl, "x-default": en } },
  };
}

// Turns {mail} and {shipping} markers into links.
function Rich({ text, lang }: { text: string; lang: Lang }) {
  return (
    <>
      {text.split(/(\{mail\}|\{shipping\})/).map((part, i) =>
        part === "{mail}" ? <a key={i} href={`mailto:${LEGAL_MAIL}`}>{LEGAL_MAIL}</a>
        : part === "{shipping}" ? <a key={i} href={legalHref(lang, "shipping")}>{legal[lang].shipping.title}</a>
        : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

export function LegalPage({ lang, k }: { lang: Lang; k: LegalKey }) {
  const d = dicts[lang];
  const doc = legal[lang][k];
  return (
    <>
      <Header lang={lang} altHref={legalHref(other(lang), k)} />
      <main>
        <div className="wrap">
          <nav className="crumbs" aria-label={d.nav.breadcrumb}>
            <ol>
              <li><a href={homeHref(d)}>{d.nav.home}</a></li>
              <li aria-current="page">{doc.title}</li>
            </ol>
          </nav>
          <article className="legal-doc">
            <p className="lede">{doc.eyebrow}</p>
            <h1>{doc.title}</h1>
            <p className="intro">{doc.intro}</p>
            {doc.blocks.map((b) => (
              <section key={b.h}>
                <h2>{b.h}</h2>
                {b.p?.map((t) => <p key={t}><Rich text={t} lang={lang} /></p>)}
                {b.ul && <ul>{b.ul.map((t) => <li key={t}>{t}</li>)}</ul>}
                {b.after?.map((t) => <p key={t}><Rich text={t} lang={lang} /></p>)}
              </section>
            ))}
          </article>
        </div>
      </main>
      <Footer lang={lang} />
    </>
  );
}
