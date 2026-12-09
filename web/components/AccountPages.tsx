import type { Metadata } from "next";
import { acct } from "@/lib/account-i18n";
import type { Lang } from "@/lib/i18n";
import { Account } from "./Account";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { NewsletterPage } from "./NewsletterPage";

type Kind = "account" | "newsletter";

export function accountMetadata(lang: Lang, kind: Kind): Metadata {
  return { title: `${kind === "account" ? acct[lang].title : acct[lang].nl.kicker} · Éclat by Sev`, robots: { index: false, follow: false } };
}

export function AccountPage({ lang, kind }: { lang: Lang; kind: Kind }) {
  const slug = kind === "account" ? "account" : "newsletter";
  const alt = lang === "en" ? `/nl/${slug}/` : `/${slug}/`;
  return (
    <>
      <Header lang={lang} altHref={alt} />
      <main className="wrap checkout">{kind === "account" ? <Account lang={lang} /> : <NewsletterPage lang={lang} />}</main>
      <Footer lang={lang} />
    </>
  );
}
