import type { Metadata } from "next";
import { DreamArt } from "@/components/art/dream-art";
import { Reveal } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHeader } from "@/components/site/page-header";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Frame } from "@/components/ui/frame";
import { businessRules, frameColorLabels, productTypeLabels, siteConfig } from "@/config/site";
import { Price } from "@/components/currency/price";
import { PaymentBadges } from "@/components/payments/payment-badges";
import { localPrices } from "@/lib/currency";
import { getProducts, type ProductOption } from "@/server/catalog";
import { getRates } from "@/server/currency";

export const metadata: Metadata = {
  title: "Pricing, frames & sizes",
  description:
    "Framed fine-art prints and gallery canvases in four sizes. See prices, frame colours, a size guide and delivery times.",
};

/** Unique sizes per product type with the lowest price for that size. */
function sizesFor(products: ProductOption[], type: ProductOption["type"]) {
  const map = new Map<string, ProductOption & { frames: string[] }>();
  for (const p of products.filter((p) => p.type === type)) {
    const existing = map.get(p.sizeLabel);
    if (!existing) map.set(p.sizeLabel, { ...p, frames: p.frameColor ? [p.frameColor] : [] });
    else {
      if (p.frameColor) existing.frames.push(p.frameColor);
      if (p.priceCents < existing.priceCents) existing.priceCents = p.priceCents;
    }
  }
  return [...map.values()];
}

export default async function PricingPage() {
  const products = await getProducts();
  const framed = sizesFor(products, "FRAMED_PRINT");
  const canvas = sizesFor(products, "CANVAS");
  const allSizes = [...new Map([...framed, ...canvas].map((p) => [p.sizeLabel, p])).values()].sort(
    (a, b) => a.widthMm - b.widthMm,
  );
  const largest = Math.max(...allSizes.map((s) => s.heightMm), 1);
  const { creationDays, shippingDays } = businessRules;
  const rates = getRates();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Custom surreal pet portrait",
          brand: { "@type": "Brand", name: siteConfig.name },
          description: siteConfig.description,
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: siteConfig.currency,
            lowPrice: (Math.min(...products.map((p) => p.priceCents)) / 100).toFixed(2),
            highPrice: (Math.max(...products.map((p) => p.priceCents)) / 100).toFixed(2),
            offerCount: products.length,
          },
        }}
      />
      <PageHeader
        eyebrow="Pricing"
        title="One portrait, framed your way"
        description="Every price includes the custom artwork, a watermarked preview, two free revisions and museum-grade printing. Shipping is calculated at checkout."
      />

      <Container width="wide" className="grid gap-8 pb-20 lg:grid-cols-2">
        {[
          {
            title: productTypeLabels.FRAMED_PRINT,
            rows: framed,
            tone: "black" as const,
            blurb:
              "Giclée print on fine-art paper with a white mat, behind glazing in a solid wood frame.",
          },
          {
            title: productTypeLabels.CANVAS,
            rows: canvas,
            tone: "none" as const,
            blurb:
              "Stretched over a solid wood bar with the image wrapping around the edges. No frame needed.",
          },
        ].map((group, gi) => (
          <Reveal
            key={group.title}
            delay={gi * 0.1}
            className="flex flex-col gap-6 rounded-card bg-ink-900/50 p-8 border-hairline"
          >
            <div className="flex items-center gap-6">
              <Frame tone={group.tone} mat={group.tone !== "none"} className="w-20 shrink-0">
                <div className="aspect-[3/4]">
                  <DreamArt seed={gi ? "underwater:cat:price" : "cosmic:dog:price"} hideLabel />
                </div>
              </Frame>
              <div>
                <h2 className="text-display-sm">{group.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-cream-300">{group.blurb}</p>
              </div>
            </div>
            <table className="w-full text-left">
              <caption className="sr-only">{group.title} sizes and prices</caption>
              <thead>
                <tr className="border-b border-ink-700 text-xs tracking-eyebrow text-cream-400 uppercase">
                  <th scope="col" className="py-3 font-normal">
                    Size
                  </th>
                  {gi === 0 && (
                    <th scope="col" className="py-3 font-normal">
                      Frames
                    </th>
                  )}
                  <th scope="col" className="py-3 text-right font-normal">
                    Price
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map((row) => (
                  <tr key={row.sizeLabel} className="border-b border-ink-700/60">
                    <td className="py-4 text-cream-50">{row.sizeLabel}</td>
                    {gi === 0 && (
                      <td className="py-4 text-sm text-cream-300">
                        {row.frames.map((f) => frameColorLabels[f] ?? f).join(", ")}
                      </td>
                    )}
                    <td className="py-4 text-right font-display text-2xl text-gold-300">
                      <Price amounts={localPrices(row.priceCents, rates)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Reveal>
        ))}
        <PaymentBadges className="lg:col-span-2" />
      </Container>

      {/* Frame colours */}
      <Container width="wide" className="pb-20">
        <h2 className="mb-8 text-display-md">Frame colours</h2>
        <div className="grid grid-cols-3 gap-6 sm:max-w-2xl">
          {(["black", "white", "natural"] as const).map((tone) => (
            <div key={tone} className="flex flex-col items-center gap-3">
              <Frame tone={tone} className="w-full">
                <div className="aspect-[3/4]">
                  <DreamArt
                    seed={`dreamscape:${tone === "white" ? "cat" : "dog"}:frame`}
                    hideLabel
                  />
                </div>
              </Frame>
              <p className="text-sm text-cream-200">{frameColorLabels[tone]}</p>
            </div>
          ))}
        </div>
      </Container>

      {/* Size guide, drawn to scale */}
      <Container width="wide" className="pb-20">
        <h2 className="mb-3 text-display-md">Size guide</h2>
        <p className="mb-10 max-w-2xl text-cream-300">
          Print sizes drawn to scale relative to each other. Frames add roughly 1 in (2.5 cm) on
          each side.
        </p>
        <div className="relative flex h-80 items-end gap-6 overflow-x-auto rounded-card bg-[radial-gradient(ellipse_at_top,#2a2540,#15121f)] px-8 pb-0 border-hairline">
          {allSizes.map((s) => (
            <div key={s.sizeLabel} className="flex shrink-0 flex-col items-center gap-2 pb-[96px]">
              <div
                className="border border-gold-400/60 bg-gradient-to-br from-violet-600/40 to-teal-600/30"
                style={{
                  height: `${(s.heightMm / largest) * 170}px`,
                  width: `${(s.widthMm / largest) * 170}px`,
                }}
              />
              <span className="text-xs text-cream-200">{s.sizeLabel}</span>
            </div>
          ))}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[76px] bg-gradient-to-b from-[#3b2b22] to-[#21170f]"
          />
        </div>
      </Container>

      {/* Timing */}
      <Container width="wide" className="pb-24">
        <h2 className="mb-8 text-display-md">How long it takes</h2>
        <ol className="grid gap-px overflow-hidden rounded-card bg-gold-400/10 border-hairline md:grid-cols-3">
          {[
            [
              "Artwork & preview",
              `${creationDays.min}–${creationDays.max} days`,
              "From your order to your first preview.",
            ],
            ["Printing & framing", "2–5 days", "Starts the moment you approve."],
            [
              "Shipping",
              `${shippingDays.domestic.min}–${shippingDays.domestic.max} days US · ${shippingDays.international.min}–${shippingDays.international.max} days international`,
              "Tracked delivery to your door.",
            ],
          ].map(([title, time, note]) => (
            <li key={title} className="flex flex-col gap-2 bg-ink-950 p-8">
              <p className="text-xs tracking-eyebrow text-gold-400 uppercase">{title}</p>
              <p className="font-display text-3xl text-cream-50">{time}</p>
              <p className="text-sm text-cream-300">{note}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 flex justify-center">
          <ButtonLink href="/order" size="lg">
            Commission your pet
          </ButtonLink>
        </div>
      </Container>
    </>
  );
}
