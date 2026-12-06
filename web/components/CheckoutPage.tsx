import type { Metadata } from "next";
import { dicts, type Lang } from "@/lib/i18n";
import { CheckoutForm, Thanks } from "./Checkout";
import { Footer } from "./Footer";
import { Header } from "./Header";

type Kind = "form" | "thanks";

export function checkoutMetadata(lang: Lang, kind: Kind): Metadata {
  const d = dicts[lang];
  return { title: `${d.checkout.title} · Éclat by Sev`, robots: { index: false, follow: false } };
}

export function CheckoutPage({ lang, kind }: { lang: Lang; kind: Kind }) {
  const alt = lang === "en" ? "/nl/checkout/" : "/checkout/";
  return (
    <>
      <Header lang={lang} altHref={kind === "form" ? alt : `${alt}thanks/`} />
      <main className="wrap checkout">{kind === "form" ? <CheckoutForm lang={lang} /> : <Thanks lang={lang} />}</main>
      <Footer lang={lang} />
    </>
  );
}
