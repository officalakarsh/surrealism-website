/**
 * Launch catalog: the six styles, the PLACEHOLDER products and the SAMPLE
 * gallery. Used by the database seed (prisma/seed.ts) and, when no database
 * is configured yet, served directly by the storefront (src/server/catalog.ts)
 * so the site can be deployed as a showcase before the database exists.
 *
 * Plain data with relative imports only: prisma/seed.ts imports it via tsx.
 */

export type CatalogProductType = "FRAMED_PRINT" | "CANVAS";

export const STYLES = [
  {
    slug: "dreamscape",
    name: "Dreamscape",
    tagline: "Soft-focus worlds stitched from clouds and memory.",
    description:
      "Your pet drifts through a pastel twilight of floating islands, impossible staircases and moons that hang close enough to touch.",
  },
  {
    slug: "cosmic",
    name: "Cosmic",
    tagline: "A nebula-born guardian among the stars.",
    description:
      "Rendered in deep-space violets and teals, your companion becomes a constellation, crowned by galaxies and orbited by tiny planets.",
  },
  {
    slug: "melting-clocks",
    name: "Melting Clocks",
    tagline: "Time slows down for the ones we love.",
    description:
      "An homage to classic surrealism: desert light, long shadows and liquid timepieces draped across a dreaming landscape.",
  },
  {
    slug: "royal-surreal",
    name: "Royal Surreal",
    tagline: "Old-master nobility with a strange twist.",
    description:
      "Velvet, gilt and candlelight in the manner of a court portrait, until you notice the floating fish and the door in the sky.",
  },
  {
    slug: "underwater",
    name: "Underwater",
    tagline: "Bioluminescent calm beneath the waves.",
    description:
      "Light falls through rippling water as jellyfish glow and coral cathedrals rise around your pet in an aquamarine hush.",
  },
  {
    slug: "floral-fantasy",
    name: "Floral Fantasy",
    tagline: "Blooming, overgrown and enchanted.",
    description:
      "Your companion emerges from an impossible garden of oversized blossoms, butterflies and vines lit by golden-hour haze.",
  },
] as const;

export interface SeedProduct {
  type: CatalogProductType;
  sizeLabel: string;
  widthMm: number;
  heightMm: number;
  frameColor: string | null;
  providerSku: string;
  costCents: number;
  creativeFeeCents: number;
}

const inch = (n: number) => Math.round(n * 25.4);

/** PLACEHOLDER pricing. Replace with real provider quotes (Phase 5). */
const FRAMED_SIZES = [
  { w: 8, h: 10, cost: 3500, fee: 6400 },
  { w: 12, h: 16, cost: 5500, fee: 9400 },
  { w: 16, h: 20, cost: 7500, fee: 11400 },
  { w: 24, h: 32, cost: 12500, fee: 16400 },
];
const FRAME_COLORS = ["black", "white", "natural"];
const CANVAS_SIZES = [
  { w: 12, h: 16, cost: 4500, fee: 8400 },
  { w: 16, h: 20, cost: 6000, fee: 9900 },
  { w: 24, h: 32, cost: 9500, fee: 13400 },
];

export const PRODUCTS: SeedProduct[] = [
  ...FRAMED_SIZES.flatMap(({ w, h, cost, fee }) =>
    FRAME_COLORS.map((frameColor) => ({
      type: "FRAMED_PRINT" as const,
      sizeLabel: `${w} x ${h} in`,
      widthMm: inch(w),
      heightMm: inch(h),
      frameColor,
      providerSku: `PLACEHOLDER-FRAMED-${w}X${h}`,
      costCents: cost,
      creativeFeeCents: fee,
    })),
  ),
  ...CANVAS_SIZES.map(({ w, h, cost, fee }) => ({
    type: "CANVAS" as const,
    sizeLabel: `${w} x ${h} in`,
    widthMm: inch(w),
    heightMm: inch(h),
    frameColor: null,
    providerSku: `PLACEHOLDER-CANVAS-${w}X${h}`,
    costCents: cost,
    creativeFeeCents: fee,
  })),
];

/**
 * SAMPLE gallery entries rendered with generated placeholder art
 * ("placeholder:" keys). Only seeded when the gallery is empty; delete or
 * unpublish them in the admin once real commissions are added.
 */
export const SAMPLE_GALLERY: {
  title: string;
  petType: "DOG" | "CAT";
  style: string;
  featured: boolean;
}[] = [
  { title: "Sample · Moonlit dreamer", petType: "DOG", style: "dreamscape", featured: true },
  { title: "Sample · Stardust", petType: "CAT", style: "cosmic", featured: true },
  { title: "Sample · Hour of gold", petType: "DOG", style: "melting-clocks", featured: true },
  { title: "Sample · Her Majesty", petType: "CAT", style: "royal-surreal", featured: true },
  { title: "Sample · Deep blue", petType: "DOG", style: "underwater", featured: true },
  { title: "Sample · In bloom", petType: "CAT", style: "floral-fantasy", featured: true },
  { title: "Sample · Cloud walker", petType: "CAT", style: "dreamscape", featured: false },
  { title: "Sample · Nebula pup", petType: "DOG", style: "cosmic", featured: false },
  { title: "Sample · Persistence", petType: "CAT", style: "melting-clocks", featured: false },
  { title: "Sample · The Duke", petType: "DOG", style: "royal-surreal", featured: false },
  { title: "Sample · Tidal", petType: "CAT", style: "underwater", featured: false },
  { title: "Sample · Petal crown", petType: "DOG", style: "floral-fantasy", featured: false },
];
