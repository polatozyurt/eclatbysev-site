import type { MetadataRoute } from "next";
import { dicts, catHref, SITE } from "@/lib/i18n";
import { legalHref, legalKeys } from "@/lib/legal";
import { categories } from "@/lib/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { en: "/", nl: "/nl/" },
    ...categories.map((c) => ({ en: catHref(dicts.en, c), nl: catHref(dicts.nl, c) })),
    ...legalKeys.map((k) => ({ en: legalHref("en", k), nl: legalHref("nl", k) })),
  ];
  return pages.flatMap((p) =>
    [p.en, p.nl].map((path) => ({
      url: `${SITE}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "/" ? 1 : legalKeys.some((k) => path.includes(legalHref("en", k)) || path.includes(legalHref("nl", k))) ? 0.3 : 0.8,
      alternates: { languages: { en: `${SITE}${p.en}`, nl: `${SITE}${p.nl}` } },
    })),
  );
}
