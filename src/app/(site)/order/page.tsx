import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { localPrices } from "@/lib/currency";
import { getProducts, getStyles } from "@/server/catalog";
import { getRates } from "@/server/currency";
import { OrderWizard, type PricedProduct } from "./order-wizard";

export const metadata: Metadata = {
  title: "Commission your pet",
  description: "Upload your photos, choose a dream-world and a frame. Preview before printing, two free revisions.",
};

export default async function OrderPage() {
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
