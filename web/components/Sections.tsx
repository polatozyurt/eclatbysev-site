"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { dicts, REVIEW, type Lang } from "@/lib/i18n";
import { INSTAGRAM } from "@/lib/products";
import { Accent, words } from "./Accent";
import { EASE, Reveal, Rule } from "./motion";

const ICONS = [
  <><rect x="3" y="8" width="18" height="4" /><path d="M5 12v9h14v-9M12 8v13M12 8C10 4 6.5 4.5 7.5 7c.6 1.2 2.7 1 4.5 1zM12 8c2-4 5.5-3.5 4.5-1-.6 1.2-2.7 1-4.5 1z" /></>,
  <><path d="M2 7h12v9H2zM14 10h4l3 3v3h-7" /><circle cx="6" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  <><path d="M5 8h14l-1 13H6z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" /></>,
];

// The three promises; each line icon draws itself in.
export function Perks({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  return (
    <section className="perks" aria-label={d.perks.aria}>
      <ul className="wrap">
        {d.perks.items.map((t, i) => (
          <Reveal as="li" key={t} delay={i * 0.12} y={12}>
            <motion.svg
              viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
              initial="off" whileInView="on" viewport={{ once: true }}
            >
              <motion.g variants={{ off: { pathLength: 0, opacity: 0 }, on: { pathLength: 1, opacity: 1 } }} transition={{ duration: 1.4, delay: 0.2 + i * 0.12, ease: EASE }}>
                {ICONS[i]}
              </motion.g>
            </motion.svg>
            {t}
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

// Night band: the sunburst rises and its rays fan out, sparkles twinkle, the quote arrives word by word.
export function Night({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  const rays = [-60, -40, -20, 0, 20, 40, 60];
  return (
    <section className="band night" aria-label={d.night.aria}>
      <div className="sparkles" aria-hidden="true">
        {[[12, 22, 0], [86, 30, 1.2], [22, 74, 2.1], [78, 70, 0.6], [50, 14, 1.7], [64, 86, 2.6]].map(([x, y, delay], i) => (
          <span key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }} />
        ))}
      </div>
      <div className="wrap">
        <motion.svg className="burst" viewBox="0 0 120 66" aria-hidden="true" initial="off" whileInView="on" viewport={{ once: true }}>
          <g fill="currentColor">
            <motion.path d="M36 66a24 24 0 0 1 48 0z" variants={{ off: { y: 24, opacity: 0 }, on: { y: 0, opacity: 1 } }} transition={{ duration: 1, ease: EASE }} />
            {rays.map((r, i) => (
              <g key={r} transform={`rotate(${r} 60 66)`}>
                <motion.rect
                  x="58.5" y="2" width="3" height="30" rx="1.5"
                  style={{ transformBox: "fill-box", originY: 1 }}
                  variants={{ off: { scaleY: 0 }, on: { scaleY: 1 } }}
                  transition={{ duration: 0.7, delay: 0.5 + Math.abs(i - 3) * 0.09, ease: EASE }}
                />
              </g>
            ))}
          </g>
        </motion.svg>
        <blockquote aria-label={d.night.quote.replaceAll("*", "")}>
          {words(d.night.quote).map((w, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.6 + i * 0.08, ease: EASE }}
              style={{ display: "inline-block" }}
            >
              {w.em ? <em>{w.w}</em> : w.w}&nbsp;
            </motion.span>
          ))}
        </blockquote>
        <Reveal delay={1.2} y={10}><p>{d.night.from}</p></Reveal>
      </div>
    </section>
  );
}

// Sev's story: the photo and its sand frame drift apart on scroll; Istanbul → Utrecht → Europe is drawn as a route.
export function Story({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const frameY = useTransform(scrollYProgress, [0, 1], [-20, 30]);
  return (
    <section className="band" id="story">
      <div className="wrap story" ref={ref}>
        <div className="photo">
          <motion.div className="frame" style={{ y: frameY }} aria-hidden="true" />
          <motion.div className="pic" style={{ y: photoY }}>
            <Image src="/img/drop-earrings.jpg" alt={d.story.photoAlt} fill sizes="(max-width:820px) 90vw, 40vw" />
          </motion.div>
        </div>
        <div>
          <Reveal><p className="lede">{d.story.hey}</p></Reveal>
          <Reveal delay={0.08}><h2><Accent text={d.story.title} /></h2></Reveal>
          {d.story.paras.map((p, i) => (
            <Reveal key={i} delay={0.15 + i * 0.08} y={16}><p className="para">{p}</p></Reveal>
          ))}
          <Reveal delay={0.4} y={10}><p className="sig">{d.story.sig}</p></Reveal>
          <div className="facts">
            <motion.span className="route" aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, delay: 0.3, ease: EASE }} />
            {d.story.facts.map(([place, note], i) => (
              <motion.div key={place} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.4 + i * 0.5, ease: EASE }}>
                <i className="dot" aria-hidden="true" />
                <b>{place}</b>
                {note}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Review({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  return (
    <section className="band review" aria-label={d.review.aria}>
      <div className="wrap">
        <div className="stars" role="img" aria-label={d.review.stars}>
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span key={i} aria-hidden="true" initial={{ opacity: 0, scale: 0.3, rotate: -40 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: i * 0.1 }}>
              ★
            </motion.span>
          ))}
        </div>
        <Reveal delay={0.3}><blockquote lang="en">{REVIEW.quote}</blockquote></Reveal>
        <Reveal delay={0.45} y={10}><div className="who">{d.review.who}</div></Reveal>
        <details>
          <summary>{d.review.more}</summary>
          <p lang="en">{REVIEW.full}</p>
          <div className="reply"><strong>{d.review.replied}</strong> <span lang="en">{REVIEW.reply}</span></div>
        </details>
      </div>
    </section>
  );
}

export function Gifting({ lang, id = "gifting", tight = false }: { lang: Lang; id?: string; tight?: boolean }) {
  const d = dicts[lang];
  return (
    <section className={`band${tight ? " tight" : ""}`} id={id}>
      <div className="wrap">
        <Reveal className="center"><h2><Accent text={d.gift.title} /></h2></Reveal>
        <div className="gift">
          {d.gift.items.map(([h, p], i) => (
            <Reveal as="article" key={h} delay={i * 0.12}>
              <Rule delay={0.1 + i * 0.12} />
              <h3>{h}</h3>
              <p>{p}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Instagram({ lang }: { lang: Lang }) {
  const d = dicts[lang];
  return (
    <section className="band" style={{ paddingTop: 0 }}>
      <Reveal className="wrap">
        <div className="ig">
          <div>
            <h3><Accent text={d.ig.title} /></h3>
            <p>{d.ig.text}</p>
          </div>
          <a className="btn btn-quiet" href={INSTAGRAM}>@eclatbysev</a>
        </div>
      </Reveal>
    </section>
  );
}
