/**
 * Database seed: `npm run db:seed` (also run by `prisma migrate reset`).
 *
 * Safe to re-run: every record is upserted or looked up first.
 *  - Owner admin account from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
 *  - The six launch styles
 *  - PLACEHOLDER products. Provider SKUs and costs are not real yet: they are
 *    replaced with live Prodigi sandbox SKUs and quotes in Phase 5.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import type { ProductType } from "../src/generated/prisma/enums";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set DIRECT_URL or DATABASE_URL in .env before seeding.");
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const STYLES = [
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

interface SeedProduct {
  type: ProductType;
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

const PRODUCTS: SeedProduct[] = [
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

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("! SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set: skipping admin account.");
    return;
  }
  if (password.length < 12 || password === "change-me-to-a-long-passphrase") {
    throw new Error(
      "SEED_ADMIN_PASSWORD must be at least 12 characters and not the example value.",
    );
  }
  const passwordHash = await bcrypt.hash(password, 12);
  await db.admin.upsert({
    where: { email },
    // Re-seeding resets the password to the value in .env.
    update: { passwordHash },
    create: { email, passwordHash, name: "Owner" },
  });
  console.log(`✓ admin ${email}`);
}

async function seedStyles() {
  for (const [sortOrder, style] of STYLES.entries()) {
    await db.style.upsert({
      where: { slug: style.slug },
      // Don't overwrite edits made in the admin later; only create if missing.
      update: {},
      create: { ...style, sortOrder },
    });
  }
  console.log(`✓ ${STYLES.length} styles`);
}

async function seedProducts() {
  let created = 0;
  for (const [sortOrder, p] of PRODUCTS.entries()) {
    const existing = await db.product.findFirst({
      where: { provider: "PRODIGI", providerSku: p.providerSku, frameColor: p.frameColor },
    });
    if (existing) continue;
    await db.product.create({ data: { ...p, provider: "PRODIGI", sortOrder } });
    created++;
  }
  console.log(`✓ products (${created} created, ${PRODUCTS.length - created} already present)`);
}

/**
 * SAMPLE gallery entries rendered with generated placeholder art
 * ("placeholder:" keys). Only seeded when the gallery is empty; delete or
 * unpublish them in the admin once real commissions are added.
 */
const SAMPLE_GALLERY: {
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

async function seedGallery() {
  if ((await db.galleryItem.count()) > 0) {
    console.log("✓ gallery (already has items, skipped)");
    return;
  }
  const styles = await db.style.findMany({ select: { id: true, slug: true } });
  const bySlug = new Map(styles.map((s) => [s.slug, s.id]));
  for (const [i, g] of SAMPLE_GALLERY.entries()) {
    const seed = `${g.style}:${g.petType.toLowerCase()}:${i}`;
    await db.galleryItem.create({
      data: {
        title: g.title,
        petType: g.petType,
        styleId: bySlug.get(g.style),
        imageKey: `placeholder:${seed}`,
        beforeImageKey: `placeholder:${seed}`,
        featured: g.featured,
        published: true,
        sortOrder: i,
      },
    });
  }
  console.log(`✓ ${SAMPLE_GALLERY.length} sample gallery items`);
}

async function main() {
  await seedAdmin();
  await seedStyles();
  await seedProducts();
  await seedGallery();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
