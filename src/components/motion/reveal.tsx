"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { duration, easing } from "@/styles/tokens";

interface RevealProps {
  children: ReactNode;
  /** Seconds to wait before animating (for simple staggering). */
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
}

/** Fades and un-blurs content upward as it scrolls into view. */
export function Reveal({ children, delay = 0, className, as = "div" }: RevealProps) {
  const reduce = useReducedMotion();
  const Component = motion[as];
  if (reduce) {
    const Static = as;
    return <Static className={className}>{children}</Static>;
  }
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: duration.slow, ease: easing.dream, delay }}
    >
      {children}
    </Component>
  );
}
