"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { dicts, type Lang } from "@/lib/i18n";
import { etsyListing, products, categories, type Category, type Product } from "@/lib/products";
import { EASE } from "./motion";
import { AddToBag } from "./cart";

function Card({ p, lang, i }: { p: Product; lang: Lang; i: number }) {
  const d = dicts[lang];
  const media = useRef<HTMLDivElement>(null);
  return (
    <motion.div
      layout
      className="card"
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.25 } }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, delay: (i % 4) * 0.08, ease: EASE, layout: { duration: 0.6, ease: EASE } }}
    >
      <a className="card-link" href={etsyListing(p)}>
        <div className="media" ref={media}>
          <Image src={`/img/${p.slug}.jpg`} alt={p.alt[lang]} fill sizes="(max-width:600px) 50vw, (max-width:1000px) 33vw, 25vw" />
          {p.waterResistant && <span className="badge">{d.shop.water}</span>}
        </div>
        <div className="body">
          <div className="cat">{d.catOne[p.category]}</div>
          <h3>{p.name}</h3>
          <div className="price">
            €{p.price}
            <small>{d.shop.view}</small>
          </div>
        </div>
      </a>
      <AddToBag slug={p.slug} lang={lang} mediaRef={media} />
    </motion.div>
  );
}

// A grid of products. With filters, the chips reorder it with a soft layout animation.
export function ProductGrid({ lang, only, filters = false, head }: { lang: Lang; only?: Category; filters?: boolean; head?: ReactNode }) {
  const d = dicts[lang];
  const [cur, setCur] = useState<Category | "all">(only ?? "all");
  const list = products.filter((p) => cur === "all" || p.category === cur);
  const opts: (Category | "all")[] = ["all", ...categories];

  return (
    <>
      {head && <div className="head">{head}
      {filters && (
        <div className="filters" role="group" aria-label={d.shop.filter}>
          {opts.map((c) => (
            <button key={c} className="chip" type="button" aria-pressed={c === cur} onClick={() => setCur(c)}>
              <b>{c === "all" ? d.all : d.catName[c]}</b>
              <span>{c === "all" ? products.length : products.filter((p) => p.category === c).length}</span>
            </button>
          ))}
        </div>
      )}</div>}
      <motion.div layout className="grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p, i) => (
            <Card key={p.slug} p={p} lang={lang} i={i} />
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
