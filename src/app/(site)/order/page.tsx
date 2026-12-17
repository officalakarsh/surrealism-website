import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { localPrices } from "@/lib/currency";
import { hasDatabase } from "@/lib/env";
import { getProducts, getStyles } from "@/server/catalog";
import { getRates } from "@/server/currency";
import { OrderWizard, type PricedProduct } from "./order-wizard";

export const metadata: Metadata = {
  title: "Commission your pet",
  description: "Upload your photos, choose a dream-world and a frame. Preview before printing, two free revisions.",
};

export default async function OrderPage() {
  // Showcase deploy (no database yet): ordering is switched off.
  if (!hasDatabase()) return <OrderingSoon />;
  const [styles, catalog] = await Promise.all([getStyles(), getProducts()]);
  const rates = getRates();
  const products: PricedProduct[] = catalog.map((p) => ({ ...p, prices: localPrices(p.priceCents, rates) }));
  return (
    <Container width="wide" className="pt-32 pb-24 sm:pt-36">
      <Suspense fallback={<p className="py-20 text-center text-cream-400">Preparing your studio…</p>}>
        <OrderWizard styles={styles} products={products} />
      </Suspense>
    </Container>
  );
}

/** Shown while the store runs without a database (see README, "Deploying"). */
function OrderingSoon() {
  return (
    <Container width="narrow" className="flex flex-col items-center gap-6 pt-40 pb-32 text-center">
      <p className="text-xs font-medium tracking-eyebrow text-gold-400 uppercase">Commissions</p>
      <h1 className="text-display-lg">
        Opening <em className="animate-shimmer text-iridescent">very soon</em>
      </h1>
      <p className="max-w-lg text-lg leading-relaxed text-cream-300">
        We&apos;re putting the finishing touches on our studio. In the meantime, explore the
        dream-worlds your pet could wander into.
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <ButtonLink href="/styles" size="lg">
          Explore the styles
        </ButtonLink>
        <ButtonLink href="/gallery" size="lg" variant="secondary">
          See the gallery
        </ButtonLink>
      </div>
    </Container>
  );
}
