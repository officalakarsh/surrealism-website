"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useState } from "react";
import { DreamArt } from "@/components/art/dream-art";
import { ButtonLink } from "@/components/ui/button";
import { Frame } from "@/components/ui/frame";
import { easing } from "@/styles/tokens";

/** Artworks the hero cycles through, one per style. */
const CYCLE = [
  "dreamscape:dog:hero",
  "cosmic:cat:hero",
  "underwater:dog:hero",
  "royal-surreal:cat:hero",
  "floral-fantasy:dog:hero",
  "melting-clocks:cat:hero",
];

/**
 * Full-screen looping hero: drifting light blobs, a starfield, a central frame
 * whose artwork "melts" from one dream-world into the next, and two satellite
 * frames that float and follow the pointer.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % CYCLE.length), 4200);
    return () => clearInterval(t);
  }, [reduce]);

  // Pointer parallax for the floating frames.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });
  const nearX = useTransform(sx, (v) => v * 28);
  const nearY = useTransform(sy, (v) => v * 28);
  const farX = useTransform(sx, (v) => v * -14);
  const farY = useTransform(sy, (v) => v * -14);

  return (
    <section
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-24 pb-16"
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
    >
      {/* Background: morphing light and stars */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="hero-blob absolute top-10 -left-40 h-[34rem] w-[34rem] rounded-full bg-violet-600/30 blur-3xl" />
        <div className="hero-blob absolute top-1/3 -right-32 h-[30rem] w-[30rem] rounded-full bg-teal-500/20 blur-3xl [animation-delay:-6s]" />
        <div className="hero-blob absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-gold-500/15 blur-3xl [animation-delay:-11s]" />
        <div className="hero-stars absolute inset-0 opacity-60" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent" />
      </div>

      <div className="mx-auto grid w-full max-w-[90rem] items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative z-10 flex flex-col items-start gap-7">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: easing.dream }}
            className="text-xs font-medium tracking-eyebrow text-gold-400 uppercase"
          >
            Surreal pet portraits · framed &amp; delivered
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.2, ease: easing.dream, delay: 0.1 }}
            className="text-display-xl"
          >
            Your pet, <em className="animate-shimmer text-iridescent font-display">reimagined</em>
            <br />
            as a dream.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.4 }}
            className="max-w-xl text-lg leading-relaxed text-cream-300"
          >
            Send us a few photos. We turn your companion into a one-of-a-kind surreal artwork, you
            approve the preview, and it arrives museum-framed at your door.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6 }}
          >
            <ButtonLink href="/order" size="lg">
              Commission your pet
              <span
                aria-hidden
                className="transition-transform duration-500 group-hover:translate-x-1"
              >
                →
              </span>
            </ButtonLink>
          </motion.div>
          <p className="text-sm text-cream-400">
            Preview before printing · 2 free revisions · Ships worldwide
          </p>
        </div>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-md lg:max-w-lg" aria-hidden>
          <motion.div
            style={{ x: farX, y: farY }}
            className="absolute top-6 -left-6 w-[38%] -rotate-6 animate-float [animation-delay:-3s] sm:-left-16"
          >
            <Frame tone="gold" mat={false}>
              <div className="aspect-[3/4]">
                <DreamArt seed="cosmic:dog:sat" hideLabel />
              </div>
            </Frame>
          </motion.div>
          <motion.div
            style={{ x: nearX, y: nearY }}
            className="absolute inset-x-[12%] top-[8%] z-10 animate-float"
          >
            <Frame tone="black">
              <div className="relative aspect-[3/4] overflow-hidden">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={CYCLE[index]}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 1.08, filter: "blur(14px) saturate(1.6)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px) saturate(1)" }}
                    exit={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
                    transition={{ duration: 1.6, ease: easing.melt }}
                  >
                    <DreamArt seed={CYCLE[index]} priority sizes="(min-width: 1024px) 30vw, 75vw" />
                  </motion.div>
                </AnimatePresence>
              </div>
            </Frame>
          </motion.div>
          <motion.div
            style={{ x: farX, y: farY }}
            className="absolute -right-4 bottom-2 w-[34%] rotate-6 animate-float [animation-delay:-5s] sm:-right-10"
          >
            <Frame tone="white" mat={false}>
              <div className="aspect-[3/4]">
                <DreamArt seed="floral-fantasy:cat:sat" hideLabel />
              </div>
            </Frame>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
