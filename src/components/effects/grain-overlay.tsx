/**
 * Subtle film-grain texture over the whole page. Pure CSS and SVG: no JS, no
 * image request, and pointer-events: none so it never blocks clicks.
 * Kept static (no animation), so it is safe for reduced-motion users.
 */
const noise =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
  );

export function GrainOverlay() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] opacity-[0.06] mix-blend-overlay"
      style={{ backgroundImage: `url("${noise}")` }}
    />
  );
}
