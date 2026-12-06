"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Fragment, useRef } from "react";
import { dicts, type Lang } from "@/lib/i18n";
import { products } from "@/lib/products";
import { words } from "./Accent";
import { EASE } from "./motion";

const TRIO = ["flower-lariat", "sunburst-necklace", "celestial-ring"];
const DRIFT = [-70, -150, -40]; // each photo rises at its own pace on scroll

function Figure({ i, slug, alt, progress }: { i: number; slug: string; alt: string; progress: MotionValue<number> }) {
  const y = useTransform(progress, [0, 1], [0, DRIFT[i]]);
  return (
    <motion.figure
      style={{ y }}
      initial={{ opacity: 0, clipPath: "inset(100% 0 0 0)" }}
      animate={{ opacity: 1, clipPath: "inset(0% 0 0 0)" }}
      transition={{ duration: 1.3, delay: 0.55 + [0.15, 0, 0.3][i], ease: EASE }}
    >
      <motion.div
        initial={{ scale: 1.18 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, delay: 0.55, ease: EASE }}
        className="fill"
      >
        <Image src={`/img/${slug}.jpg`} alt={alt} fill sizes="(max-width:600px) 50vw, 33vw" priority={i === 1} />
      </motion.div>
    </motion.figure>
  );
}

export function Hero({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const trio = TRIO.map((s) => products.find((p) => p.slug === s)!);

  return (
    <section className="hero" ref={ref}>
      <div className="wrap">
        <motion.p className="lede" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
          {d.hero.lede}
        </motion.p>
        <h1 aria-label={d.hero.title.replaceAll("*", "")}>
          {words(d.hero.title).map((w, i) => (
            <Fragment key={i}>
            <span className="mask" aria-hidden="true">
              <motion.span
                className={w.em ? "shine" : undefined}
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay: 0.1 + i * 0.07, ease: EASE }}
              >
                {w.em ? <em>{w.w}</em> : w.w}
              </motion.span>
            </span>{" "}
            </Fragment>
          ))}
        </h1>
        <motion.p className="intro" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.55, ease: EASE }}>
          {d.hero.intro}
        </motion.p>
        <motion.div className="ctas" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease: EASE }}>
          <a className="btn btn-primary" href="#shop">{d.hero.cta}</a>
          <a className="btn btn-quiet" href="#story">{d.nav.story}</a>
        </motion.div>
        <div className="trip">
          {trio.map((p, i) => (
            <Figure key={p.slug} i={i} slug={p.slug} alt={p.alt[lang]} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}
