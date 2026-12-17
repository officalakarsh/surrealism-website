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
import { PRODUCTS, SAMPLE_GALLERY, STYLES } from "../src/config/catalog-data";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set DIRECT_URL or DATABASE_URL in .env before seeding.");
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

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

/** SAMPLE gallery: only seeded when the gallery is empty (see catalog-data.ts). */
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
