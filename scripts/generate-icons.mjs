/**
 * Generates the app icons (home screen, favicon, Apple touch icon) from the
 * logo mark. Run with `node scripts/generate-icons.mjs` after changing it.
 *
 * Outputs:
 *   public/icons/icon-192.png, icon-512.png   (manifest, "any")
 *   public/icons/maskable-512.png             (manifest, Android adaptive)
 *   src/app/icon.png                          (favicon, via Next file convention)
 *   src/app/apple-icon.png                    (iOS home screen, 180x180)
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const INK = "#07060b";
const GOLD = "#e2bd65";
const VIOLET = "#b9a4ff";

/** The crescent-eye mark on a square background. `scale` is the mark's share of the canvas. */
function svg(size, scale, rounded) {
  const r = rounded ? size * 0.22 : 0;
  const s = (size * scale) / 32; // the mark is drawn on a 32x32 grid
  const o = (size - 32 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs><radialGradient id="g" cx="0.5" cy="0.35" r="0.75">
    <stop offset="0" stop-color="#1d1530"/><stop offset="1" stop-color="${INK}"/></radialGradient></defs>
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#g)"/>
  <g transform="translate(${o} ${o}) scale(${s})">
    <circle cx="16" cy="16" r="14.5" fill="none" stroke="${GOLD}" stroke-width="1" opacity="0.6"/>
    <path d="M21 6.5a10 10 0 1 0 0 19 12 12 0 0 1 0-19Z" fill="${GOLD}"/>
    <circle cx="20" cy="16" r="2.2" fill="${VIOLET}"/>
  </g>
</svg>`;
}

async function png(size, scale, rounded, out) {
  await sharp(Buffer.from(svg(size, scale, rounded))).png().toFile(out);
  console.log("wrote", out);
}

mkdirSync("public/icons", { recursive: true });
await png(192, 0.72, false, "public/icons/icon-192.png");
await png(512, 0.72, false, "public/icons/icon-512.png");
// Maskable: keep the mark inside the central 80% safe zone.
await png(512, 0.56, false, "public/icons/maskable-512.png");
await png(64, 0.8, true, "src/app/icon.png");
await png(180, 0.7, false, "src/app/apple-icon.png");
