"use client";

import { MotionConfig, motion, useReducedMotion } from "motion/react";
import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

// Smooth scrolling and one shared motion config. Both step aside for "reduce motion".
export function MotionRoot({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -80 }, lerp: 0.12 });
    return () => lenis.destroy();
  }, [reduce]);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

// Fades and lifts its children in once they scroll into view.
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "article" | "li";
}) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </M>
  );
}

// A gold rule that draws itself from left to right.
export function Rule({ delay = 0 }: { delay?: number }) {
  return (
    <motion.span
      className="rule"
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.1, delay, ease: EASE }}
    />
  );
}
