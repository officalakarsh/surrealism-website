/**
 * Sample imagery: real pet photos (public/samples, see CREDITS.md) shown
 * wherever the site needs a picture before the owner's own artwork exists.
 * Replace the files in public/samples (same names) to swap them for real
 * artwork, or upload gallery items and style covers in the admin.
 *
 * Seed format: "<style-slug>:<pet>:<n>", e.g. "cosmic:cat:2". The same seed
 * always picks the same photo, so server and client render identically.
 *
 * variant="art" adds a subtle colour grade matching the style's palette;
 * variant="photo" is the untouched photo (the "before" in the slider).
 * Every image carries a small "Sample" label so it is never mistaken for a
 * real customer commission.
 */
import Image from "next/image";
import { cn } from "@/lib/cn";

type StyleKey =
  "dreamscape" | "cosmic" | "melting-clocks" | "royal-surreal" | "underwater" | "floral-fantasy";
type Pet = "cat" | "dog";

const STYLE_KEYS: StyleKey[] = [
  "dreamscape",
  "cosmic",
  "melting-clocks",
  "royal-surreal",
  "underwater",
  "floral-fantasy",
];

/** Number of photos per pet in public/samples (dog-1..N.webp, cat-1..N.webp). */
const PHOTOS_PER_PET = 10;

/** Soft colour grade per style: [top colour, bottom colour]. */
const GRADES: Record<StyleKey, [string, string]> = {
  dreamscape: ["#c9a7ff", "#f4c27a"],
  cosmic: ["#5b3df5", "#1fb5c9"],
  "melting-clocks": ["#f0a54a", "#8a4b2a"],
  "royal-surreal": ["#7a1f3d", "#d4a64a"],
  underwater: ["#1f8fb5", "#0b3d5c"],
  "floral-fantasy": ["#f28cb1", "#8fd18a"],
};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function parseSeed(seed: string): { style: StyleKey; pet: Pet; h: number; photo: number } {
  const parts = seed.toLowerCase().split(":");
  const h = hash(seed);
  const styleIndex = STYLE_KEYS.findIndex((s) => parts.includes(s));
  const style = STYLE_KEYS[styleIndex >= 0 ? styleIndex : h % STYLE_KEYS.length];
  const pet: Pet = parts.includes("cat") ? "cat" : parts.includes("dog") ? "dog" : h % 2 ? "cat" : "dog";
  // Numbered seeds (gallery items) step through the photos so neighbours differ;
  // other seeds pick one by hash.
  const n = parts.map(Number).find((x) => Number.isInteger(x) && x >= 0);
  const photo =
    n !== undefined ? (n + Math.max(styleIndex, 0) * 3) % PHOTOS_PER_PET : h % PHOTOS_PER_PET;
  return { style, pet, h, photo: photo + 1 };
}

/** Public path of the sample photo chosen for a seed. */
export function samplePhotoSrc(seed: string): string {
  const { pet, photo } = parseSeed(seed);
  return `/samples/${pet}-${photo}.webp`;
}

interface DreamArtProps {
  seed: string;
  variant?: "art" | "photo";
  /** Hide the small "Sample" label (e.g. inside tiny thumbnails). */
  hideLabel?: boolean;
  className?: string;
  title?: string;
  /** Responsive sizes hint for next/image. */
  sizes?: string;
  priority?: boolean;
}

/** Fills its parent, which must be sized (e.g. "aspect-[3/4]" or "h-full"). */
export function DreamArt({
  seed,
  variant = "art",
  hideLabel,
  className,
  title,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority,
}: DreamArtProps) {
  const { style, pet } = parseSeed(seed);
  const [top, bottom] = GRADES[style];

  return (
    <div className="relative h-full w-full overflow-hidden">
      <Image
        src={samplePhotoSrc(seed)}
        alt={title ?? `Sample photo of a ${pet}`}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", className)}
      />
      {variant === "art" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-30 mix-blend-soft-light"
          style={{ background: `linear-gradient(to bottom, ${top}, ${bottom})` }}
        />
      )}
      {!hideLabel && (
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-pill bg-black/45 px-2 py-0.5 text-[9px] font-medium tracking-[0.15em] text-white/85">
          SAMPLE
        </span>
      )}
    </div>
  );
}
