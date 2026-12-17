/**
 * Cached reads for the public storefront.
 *
 * Each function uses "use cache" with a tag, so the admin can refresh exactly
 * what changed (see CACHE_TAGS and revalidateCatalog).
 * Results are plain serialisable objects that are safe to pass to client components.
 *
 * Showcase mode: without DATABASE_URL, the built-in launch catalog
 * (src/config/catalog-data.ts) is served instead, so the storefront can be
 * deployed before the database exists.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PetType, ProductType } from "@/generated/prisma/enums";
import { PRODUCTS, SAMPLE_GALLERY, STYLES } from "@/config/catalog-data";
import { itemPrice } from "@/lib/pricing";
import { db } from "@/lib/db";
import { hasDatabase } from "@/lib/env";
import { publicUrl } from "@/server/storage";

export const CACHE_TAGS = {
  styles: "styles",
  products: "products",
  gallery: "gallery",
  reviews: "reviews",
} as const;

/** Image reference: either a real file URL or a generated placeholder. */
export type ImageRef = { kind: "url"; src: string } | { kind: "placeholder"; seed: string };

/**
 * Keys starting with "placeholder:" render generated sample art instead of
 * a file. They are used until real artwork is uploaded.
 */
export function imageRef(key: string | null | undefined, fallbackSeed: string): ImageRef {
  if (!key || key.startsWith("placeholder:")) {
    return { kind: "placeholder", seed: key?.slice("placeholder:".length) || fallbackSeed };
  }
  return { kind: "url", src: publicUrl(key) };
}

export interface StyleSummary {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string;
  cover: ImageRef;
}

export async function getStyles(): Promise<StyleSummary[]> {
  "use cache";
  cacheTag(CACHE_TAGS.styles);
  cacheLife("hours");
  if (!hasDatabase()) {
    return STYLES.map((st) => ({
      id: `demo-style-${st.slug}`,
      slug: st.slug,
      name: st.name,
      tagline: st.tagline,
      description: st.description,
      cover: imageRef(null, `${st.slug}:cover`),
    }));
  }
  const styles = await db.style.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return styles.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    tagline: s.tagline,
    description: s.description,
    cover: imageRef(s.coverImageKey, `${s.slug}:cover`),
  }));
}

export async function getStyleBySlug(slug: string): Promise<StyleSummary | null> {
  const styles = await getStyles();
  return styles.find((s) => s.slug === slug) ?? null;
}

export interface ProductOption {
  id: string;
  type: ProductType;
  sizeLabel: string;
  widthMm: number;
  heightMm: number;
  frameColor: string | null;
  /** Price from stored cost + creative fee. Checkout re-prices with a live quote. */
  priceCents: number;
  currency: string;
  productionDays: number;
}

export async function getProducts(): Promise<ProductOption[]> {
  "use cache";
  cacheTag(CACHE_TAGS.products);
  cacheLife("hours");
  if (!hasDatabase()) {
    return [...PRODUCTS]
      .sort((a, b) => a.type.localeCompare(b.type) || a.widthMm - b.widthMm)
      .map((p) => ({
        id: `demo-${p.providerSku}-${p.frameColor ?? "none"}`,
        type: p.type,
        sizeLabel: p.sizeLabel,
        widthMm: p.widthMm,
        heightMm: p.heightMm,
        frameColor: p.frameColor,
        priceCents: itemPrice(p.costCents, p.creativeFeeCents),
        currency: "USD",
        productionDays: 3,
      }));
  }
  const products = await db.product.findMany({
    where: { active: true },
    orderBy: [{ type: "asc" }, { widthMm: "asc" }, { sortOrder: "asc" }],
  });
  return products.map((p) => ({
    id: p.id,
    type: p.type,
    sizeLabel: p.sizeLabel,
    widthMm: p.widthMm,
    heightMm: p.heightMm,
    frameColor: p.frameColor,
    priceCents: itemPrice(p.costCents, p.creativeFeeCents),
    currency: p.currency,
    productionDays: p.productionDays,
  }));
}

export interface GalleryEntry {
  id: string;
  title: string;
  petType: PetType;
  petName: string | null;
  styleSlug: string | null;
  styleName: string | null;
  image: ImageRef;
  before: ImageRef | null;
  featured: boolean;
}

export async function getGallery(): Promise<GalleryEntry[]> {
  "use cache";
  cacheTag(CACHE_TAGS.gallery);
  cacheLife("hours");
  if (!hasDatabase()) {
    const names = new Map<string, string>(STYLES.map((st) => [st.slug, st.name]));
    return SAMPLE_GALLERY.map((g, i) => {
      const seed = `${g.style}:${g.petType.toLowerCase()}:${i}`;
      return {
        id: `demo-gallery-${i}`,
        title: g.title,
        petType: g.petType,
        petName: null,
        styleSlug: g.style,
        styleName: names.get(g.style) ?? null,
        image: imageRef(`placeholder:${seed}`, seed),
        before: imageRef(`placeholder:${seed}`, seed),
        featured: g.featured,
      };
    });
  }
  const items = await db.galleryItem.findMany({
    where: { published: true },
    include: { style: { select: { slug: true, name: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return items.map((g) => ({
    id: g.id,
    title: g.title,
    petType: g.petType,
    petName: g.petName,
    styleSlug: g.style?.slug ?? null,
    styleName: g.style?.name ?? null,
    image: imageRef(g.imageKey, g.id),
    before: g.beforeImageKey ? imageRef(g.beforeImageKey, `${g.id}:before`) : null,
    featured: g.featured,
  }));
}

export interface PublicReview {
  id: string;
  rating: number;
  body: string;
  displayName: string;
  petName: string;
  styleName: string;
}

/** Only real, owner-approved customer reviews. */
export async function getPublishedReviews(limit = 6): Promise<PublicReview[]> {
  "use cache";
  cacheTag(CACHE_TAGS.reviews);
  cacheLife("hours");
  if (!hasDatabase()) return []; // never show made-up reviews
  const reviews = await db.review.findMany({
    where: { published: true },
    include: { order: { select: { petName: true, style: { select: { name: true } } } } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
  return reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    body: r.body,
    displayName: r.displayName,
    petName: r.order.petName,
    styleName: r.order.style.name,
  }));
}
