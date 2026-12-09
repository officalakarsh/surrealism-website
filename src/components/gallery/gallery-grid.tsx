"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { ArtImage } from "@/components/art/art-image";
import { petTypeLabels } from "@/config/site";
import type { PetType } from "@/generated/prisma/enums";
import { cn } from "@/lib/cn";
import type { GalleryEntry, StyleSummary } from "@/server/catalog";
import { easing } from "@/styles/tokens";

interface GalleryGridProps {
  items: GalleryEntry[];
  styles: Pick<StyleSummary, "slug" | "name">[];
  /** Show filter controls (the home page shows the grid without them). */
  filterable?: boolean;
}

/** Masonry gallery with pet-type and style filters kept in the URL. */
export function GalleryGrid({ items, styles, filterable = true }: GalleryGridProps) {
  const router = useRouter();
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const pet = filterable ? params.get("pet") : null;
  const style = filterable ? params.get("style") : null;

  const petTypes = useMemo(
    () => Array.from(new Set(items.map((i) => i.petType))) as PetType[],
    [items],
  );

  const visible = items.filter(
    (i) => (!pet || i.petType === pet) && (!style || i.styleSlug === style),
  );

  function setFilter(key: "pet" | "style", value: string | null) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `?${qs}` : "?", { scroll: false });
  }

  return (
    <div className="flex flex-col gap-10">
      {filterable && (
        <div className="flex flex-col gap-4">
          <FilterRow
            label="Pet"
            value={pet}
            onChange={(v) => setFilter("pet", v)}
            options={petTypes.map((p) => ({ value: p, label: petTypeLabels[p] }))}
          />
          <FilterRow
            label="Style"
            value={style}
            onChange={(v) => setFilter("style", v)}
            options={styles.map((s) => ({ value: s.slug, label: s.name }))}
          />
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} artworks
      </p>

      {visible.length === 0 ? (
        <p className="py-16 text-center text-cream-300">
          No artworks match these filters yet.{" "}
          <button
            className="text-gold-300 underline underline-offset-4"
            onClick={() => router.replace("?", { scroll: false })}
          >
            Clear filters
          </button>
        </p>
      ) : (
        <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5">
          <AnimatePresence mode="popLayout">
            {visible.map((item, i) => (
              <motion.li
                key={item.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.6, ease: easing.dream }}
                className="group break-inside-avoid"
              >
                <figure className="overflow-hidden rounded-card bg-ink-900 border-hairline">
                  <div
                    className={cn(
                      "relative overflow-hidden",
                      i % 3 === 1 ? "aspect-[3/4]" : i % 3 === 2 ? "aspect-[4/5]" : "aspect-[2/3]",
                    )}
                  >
                    <ArtImage
                      image={item.image}
                      alt={`${item.title}${item.styleName ? `, ${item.styleName} style` : ""}`}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="transition-transform duration-[1.2s] ease-dream group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="flex items-baseline justify-between gap-3 px-4 py-3">
                    <span className="font-display text-xl text-cream-50">{item.title}</span>
                    {item.styleName && (
                      <span className="text-xs tracking-eyebrow text-gold-400 uppercase">
                        {item.styleName}
                      </span>
                    )}
                  </figcaption>
                </figure>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

function FilterRow({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  options: { value: string; label: string }[];
  onChange: (value: string | null) => void;
}) {
  const chip = (active: boolean) =>
    cn(
      "rounded-pill px-4 py-2 text-sm transition-colors",
      active
        ? "bg-gold-400 text-ink-950"
        : "border-hairline text-cream-200 hover:border-gold-400 hover:text-gold-300",
    );
  return (
    <div
      role="group"
      aria-label={`Filter by ${label.toLowerCase()}`}
      className="flex flex-wrap items-center gap-2"
    >
      <span className="mr-2 w-12 text-xs tracking-eyebrow text-cream-400 uppercase">{label}</span>
      <button
        type="button"
        aria-pressed={!value}
        className={chip(!value)}
        onClick={() => onChange(null)}
      >
        All
      </button>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          className={chip(value === o.value)}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
