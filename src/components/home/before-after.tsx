"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface BeforeAfterSliderProps {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}

/**
 * Drag (or use arrow keys) to compare the pet photo with the artwork.
 * The handle is a real range input, so it is keyboard and screen-reader accessible.
 */
export function BeforeAfterSlider({
  before,
  after,
  beforeLabel = "Your photo",
  afterLabel = "Your artwork",
  className,
}: BeforeAfterSliderProps) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);

  const setFromPointer = useCallback((clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "relative aspect-[3/4] touch-pan-y overflow-hidden rounded-frame shadow-frame select-none",
        className,
      )}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setFromPointer(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.buttons === 1) setFromPointer(e.clientX);
      }}
    >
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before}
      </div>

      <span className="pointer-events-none absolute top-3 left-3 rounded-pill bg-ink-950/70 px-3 py-1 text-xs tracking-wide text-cream-100 backdrop-blur">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-pill bg-ink-950/70 px-3 py-1 text-xs tracking-wide text-gold-300 backdrop-blur">
        {afterLabel}
      </span>

      <div
        className="pointer-events-none absolute inset-y-0 w-px bg-gold-300 shadow-glow-gold"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold-300 bg-ink-950/80 text-gold-300 backdrop-blur">
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
            <path
              d="M9 6 3 12l6 6M15 6l6 6-6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Compare photo and artwork"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
