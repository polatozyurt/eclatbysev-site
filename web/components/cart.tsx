"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { dicts, type Lang } from "@/lib/i18n";
import { CART_KEY, MAX_QTY, PREVIEW_KEY, SHOP_OPEN, eur, findProduct, type CartLine } from "@/lib/shop";
import { EASE } from "./motion";

type Cart = {
  enabled: boolean;
  soldOut: Set<string>;
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  setOpen: (v: boolean) => void;
  add: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<Cart | null>(null);
export const useCart = () => useContext(Ctx)!;

const read = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (k: string, v: unknown) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(SHOP_OPEN);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [soldOut, setSoldOut] = useState<Set<string>>(new Set());

  useEffect(() => {
    // ?cart=1 turns the hidden shop on in this browser, ?cart=0 turns it off.
    const flag = new URLSearchParams(location.search).get("cart");
    if (flag === "1") write(PREVIEW_KEY, true);
    if (flag === "0") write(PREVIEW_KEY, null);
    setEnabled(SHOP_OPEN || read(PREVIEW_KEY, false));
    setLines(read<CartLine[]>(CART_KEY, []).filter((l) => findProduct(l.slug)));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!enabled) return;
    fetch("/api/stock/")
      .then((r) => (r.ok ? r.json() : { soldOut: [] }))
      .then((d: { soldOut: string[] }) => {
        const gone = new Set(d.soldOut);
        setSoldOut(gone);
        setLines((ls) => ls.filter((l) => !gone.has(l.slug)));
      })
      .catch(() => {});
  }, [enabled]);
  // Only persist once the saved cart has been read back, or the empty initial state would overwrite it.
  useEffect(() => {
    if (loaded) write(CART_KEY, lines);
  }, [loaded, lines]);
  useEffect(() => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
  }, [isOpen]);

  const add = useCallback((slug: string) => {
    setLines((ls) => {
      const hit = ls.find((l) => l.slug === slug);
      return hit ? ls.map((l) => (l.slug === slug ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l)) : [...ls, { slug, qty: 1 }];
    });
  }, []);
  const setQty = useCallback((slug: string, qty: number) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.slug !== slug) : ls.map((l) => (l.slug === slug ? { ...l, qty: Math.min(MAX_QTY, qty) } : l))));
  }, []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Cart>(() => {
    const count = lines.reduce((a, l) => a + l.qty, 0);
    const subtotal = lines.reduce((a, l) => a + (findProduct(l.slug)?.price ?? 0) * l.qty, 0);
    return { enabled, soldOut, lines, count, subtotal, isOpen, setOpen, add, setQty, clear };
  }, [enabled, soldOut, lines, isOpen, add, setQty, clear]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const BagIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 8h14l-1 13H6z" />
    <path d="M9 10V6a3 3 0 0 1 6 0v4" />
  </svg>
);

// The bag in the header; its count pops when something is added.
export function CartButton({ lang }: { lang: Lang }) {
  const { enabled, count, setOpen } = useCart();
  if (!enabled) return null;
  return (
    <button id="bag-icon" className="bag" type="button" onClick={() => setOpen(true)} aria-label={`${dicts[lang].cart.open} (${count})`}>
      <BagIcon />
      <AnimatePresence>
        {count > 0 && (
          <motion.span key={count} className="count" initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}>
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

// Sends a small copy of the product photo flying into the bag.
function fly(from: HTMLElement | null) {
  const to = document.getElementById("bag-icon");
  const img = from?.querySelector("img");
  if (!to || !img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = img.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const ghost = img.cloneNode() as HTMLImageElement;
  Object.assign(ghost.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, objectFit: "cover", zIndex: "60", pointerEvents: "none", borderRadius: "2px" });
  ghost.removeAttribute("srcset");
  ghost.src = img.currentSrc || img.src;
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost
    .animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1, borderRadius: "2px" },
        { transform: `translate(${dx * 0.6}px,${dy * 0.6 - 60}px) scale(.45)`, opacity: 0.9, borderRadius: "40%" },
        { transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: 0.2, borderRadius: "50%" },
      ],
      { duration: 800, easing: "cubic-bezier(.5,0,.3,1)" },
    )
    .finished.finally(() => ghost.remove());
}

export function AddToBag({ slug, lang, mediaRef }: { slug: string; lang: Lang; mediaRef: React.RefObject<HTMLElement | null> }) {
  const { enabled, add, soldOut } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);
  if (!enabled) return null;
  const d = dicts[lang].cart;
  if (soldOut.has(slug)) return <button type="button" className="add" disabled>{d.soldOut}</button>;
  return (
    <button
      type="button"
      className={`add${done ? " done" : ""}`}
      onClick={() => {
        fly(mediaRef.current);
        add(slug);
        setDone(true);
      }}
    >
      {done ? `✓ ${d.added}` : d.add}
    </button>
  );
}

export function CartDrawer({ lang }: { lang: Lang }) {
  const { enabled, lines, subtotal, isOpen, setOpen, setQty } = useCart();
  const reduce = useReducedMotion();
  const d = dicts[lang];
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [isOpen, setOpen]);
  if (!enabled) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div className="scrim" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={d.cart.bag}
            initial={{ x: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: reduce ? 0 : "100%", opacity: reduce ? 0 : 1 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="drawer-head">
              <h2>{d.cart.bag}</h2>
              <button ref={closeRef} type="button" className="x" onClick={() => setOpen(false)} aria-label={d.cart.close}>×</button>
            </div>
            {!SHOP_OPEN && <p className="preview-note">{d.cart.preview}</p>}
            {lines.length === 0 ? (
              <div className="drawer-empty">
                <p>{d.cart.empty}</p>
                <button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>{d.cart.keep}</button>
              </div>
            ) : (
              <>
                <ul className="lines">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => {
                      const p = findProduct(l.slug)!;
                      return (
                        <motion.li key={l.slug} layout initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40, height: 0, paddingBlock: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                          <div className="thumb"><Image src={`/img/${p.slug}.jpg`} alt="" fill sizes="72px" /></div>
                          <div className="info">
                            <span className="cat">{d.catOne[p.category]}</span>
                            <b>{p.name}</b>
                            <div className="qty" role="group" aria-label={`${d.cart.qty}: ${p.name}`}>
                              <button type="button" onClick={() => setQty(l.slug, l.qty - 1)} aria-label="−">−</button>
                              <span aria-live="polite">{l.qty}</span>
                              <button type="button" onClick={() => setQty(l.slug, l.qty + 1)} disabled={l.qty >= MAX_QTY} aria-label="+">+</button>
                            </div>
                          </div>
                          <div className="end">
                            <span>{eur(p.price * l.qty)}</span>
                            <button type="button" className="rm" onClick={() => setQty(l.slug, 0)}>{d.cart.remove}</button>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="drawer-foot">
                  <div className="sum"><span>{d.cart.subtotal}</span><b>{eur(subtotal)}</b></div>
                  <p className="small">{d.cart.shipNote}</p>
                  <a className="btn btn-primary wide" href={`${d.base}/checkout/`}>{d.cart.checkout}</a>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
