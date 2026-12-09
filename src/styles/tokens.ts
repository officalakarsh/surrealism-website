/**
 * Design tokens for JavaScript (Framer Motion, canvas and WebGL effects).
 * These mirror src/styles/tokens.css, which remains the source of truth for
 * styling. Use Tailwind classes in components and these values only where
 * CSS can't reach. tokens.test.ts keeps the two files in sync.
 */

export const colors = {
  ink: {
    950: "#07060b",
    900: "#0d0b14",
    800: "#15121f",
    700: "#1f1b2c",
    600: "#2c2740",
    500: "#3d3756",
  },
  cream: {
    50: "#fbf8f1",
    100: "#f3ede0",
    200: "#e4dccb",
    300: "#cfc5b0",
    400: "#aca28e",
  },
  gold: {
    200: "#f6e7bd",
    300: "#eed592",
    400: "#e2bd65",
    500: "#cfa243",
    600: "#a97f2c",
    700: "#7d5c1f",
  },
  violet: {
    300: "#cdbcff",
    400: "#ab90ff",
    500: "#8c66f6",
    600: "#6c45d8",
    700: "#4c2ea3",
  },
  teal: {
    300: "#94f1e5",
    400: "#55d9c9",
    500: "#26b6a6",
    600: "#198a7e",
  },
} as const;

/** Easing curves as cubic-bezier tuples for Framer Motion. */
export const easing = {
  dream: [0.22, 1, 0.36, 1],
  melt: [0.65, 0, 0.35, 1],
} as const;

/** Durations in seconds (Framer Motion units). */
export const duration = {
  fast: 0.2,
  base: 0.45,
  slow: 0.9,
  drift: 8,
} as const;

/** Shared Framer Motion variants for consistent reveal animations. */
export const motionPresets = {
  fadeUp: {
    hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: duration.slow, ease: easing.dream },
    },
  },
  stagger: {
    visible: { transition: { staggerChildren: 0.12 } },
  },
} as const;

/** Stacking order for layered effects. */
export const zIndex = {
  base: 0,
  artwork: 10,
  header: 40,
  overlay: 50,
  modal: 60,
  grain: 70,
  cursor: 80,
} as const;
