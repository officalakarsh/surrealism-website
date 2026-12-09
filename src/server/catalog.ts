/**
 * Cached reads for the public storefront.
 *
 * Each function uses "use cache" with a tag, so the admin can refresh exactly
 * what changed (see CACHE_TAGS and revalidateCatalog).
 * Results are plain serialisable objects that are safe to pass to client components.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PetType, ProductType } from "@/generated/prisma/enums";
import { itemPrice } from "@/lib/pricing";
import { db } from "@/lib/db";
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
