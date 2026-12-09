import type { Metadata } from "next";
import { Suspense } from "react";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { PageHeader } from "@/components/site/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getGallery, getStyles } from "@/server/catalog";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Surreal portraits of dogs, cats and other beloved companions. Filter by pet and style.",
};

export default async function GalleryPage() {
  const [items, styles] = await Promise.all([getGallery(), getStyles()]);
  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title="A museum of dreaming pets"
        description="Every piece here began as an ordinary photo. Filter by companion or dream-world to find your inspiration."
      />
      <Container width="wide" className="pb-24">
        {/* useSearchParams in the grid needs a Suspense boundary. */}
        <Suspense fallback={<p className="text-cream-400">Loading gallery…</p>}>
          <GalleryGrid items={items} styles={styles} />
        </Suspense>
        <div className="mt-20 flex justify-center">
          <ButtonLink href="/order" size="lg">
            Commission your pet
          </ButtonLink>
        </div>
      </Container>
    </>
  );
}
