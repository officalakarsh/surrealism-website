import { Suspense } from "react";
import { DreamArt } from "@/components/art/dream-art";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { BeforeAfterSlider } from "@/components/home/before-after";
import { Faq, FAQ_ITEMS } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { WallMockup } from "@/components/home/wall-mockup";
import { Reveal } from "@/components/motion/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { StyleCard } from "@/components/styles/style-card";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getGallery, getPublishedReviews, getStyles } from "@/server/catalog";

const STEPS = [
  {
    title: "Share your companion",
    body: "Upload 1–5 photos and tell us their name and personality. Clear, well-lit faces work best.",
  },
  {
    title: "Choose a dream-world",
    body: "Pick one of our surreal styles, add notes, then choose a framed print or canvas and size.",
  },
  {
    title: "Approve your preview",
    body: "We create the artwork and send a watermarked preview. Two revisions are included free.",
  },
  {
    title: "Framed at your door",
    body: "Once approved, it's printed on archival paper, framed by hand and shipped to you.",
  },
];

export default async function HomePage() {
  const [styles, gallery, reviews] = await Promise.all([
    getStyles(),
    getGallery(),
    getPublishedReviews(),
  ]);
  const featured = gallery.filter((g) => g.featured).slice(0, 6);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ_ITEMS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      <Hero />

      {/* How it works */}
      <section className="py-24 sm:py-32" aria-labelledby="how-heading">
        <Container width="wide">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title={<span id="how-heading">From snapshot to surreal masterpiece</span>}
            />
          </Reveal>
          <ol className="mt-16 grid gap-px overflow-hidden rounded-card bg-gold-400/10 border-hairline sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <Reveal
                as="li"
                key={step.title}
                delay={i * 0.12}
                className="flex flex-col gap-4 bg-ink-950 p-8"
              >
                <span className="font-display text-5xl text-gold-400/80">0{i + 1}</span>
                <h3 className="text-2xl">{step.title}</h3>
                <p className="leading-relaxed text-cream-300">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* Before / after */}
      <section className="py-24" aria-labelledby="transform-heading">
        <Container width="wide" className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="mx-auto w-full max-w-md">
            <BeforeAfterSlider
              before={<DreamArt seed="dreamscape:dog:slider" variant="photo" />}
              after={<DreamArt seed="dreamscape:dog:slider" />}
            />
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-6">
            <SectionHeading
              eyebrow="The transformation"
              title={<span id="transform-heading">Every whisker, reimagined</span>}
              description="We keep what makes your pet unmistakably them: their markings, their gaze, that one ear that never stands up. Then we set them loose in a world only dreams could build."
            />
            <ul className="flex flex-col gap-3 text-cream-200">
              <li>✦ Directed by an artist, never fully automated</li>
              <li>✦ Watermarked preview before anything is printed</li>
              <li>✦ Archival inks, museum-grade paper and real wood frames</li>
            </ul>
            <div>
              <ButtonLink href="/order" variant="secondary">
                Start your commission
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Featured gallery */}
      {featured.length > 0 && (
        <section className="py-24" aria-labelledby="gallery-heading">
          <Container width="wide" className="flex flex-col gap-12">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading
                eyebrow="Gallery"
                title={<span id="gallery-heading">Dreams we&apos;ve painted</span>}
              />
              <ButtonLink href="/gallery" variant="ghost">
                View the full gallery →
              </ButtonLink>
            </Reveal>
            <Suspense>
              <GalleryGrid items={featured} styles={styles} filterable={false} />
            </Suspense>
          </Container>
        </section>
      )}

      {/* Styles */}
      <section className="py-24" aria-labelledby="styles-heading">
        <Container width="wide" className="flex flex-col gap-12">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Styles"
              title={<span id="styles-heading">Choose their dream-world</span>}
              description="Six worlds, each with its own palette and mood."
            />
            <ButtonLink href="/styles" variant="ghost">
              Explore styles →
            </ButtonLink>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {styles.map((style, i) => (
              <Reveal key={style.id} delay={(i % 3) * 0.1}>
                <StyleCard style={style} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Wall mockup */}
      <section className="py-24" aria-labelledby="wall-heading">
        <Container width="wide" className="grid items-center gap-14 lg:grid-cols-[1.3fr_1fr]">
          <Reveal>
            <WallMockup tone="natural">
              <DreamArt seed="royal-surreal:cat:wall" />
            </WallMockup>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-6">
            <SectionHeading
              eyebrow="Gallery quality"
              title={<span id="wall-heading">Made to hang, made to last</span>}
              description="Giclée prints on 310gsm fine-art paper, behind glazing in a solid wood frame, or stretched on a gallery-wrapped canvas. Ready to hang the day it arrives."
            />
            <div>
              <ButtonLink href="/pricing" variant="secondary">
                See sizes &amp; prices
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Testimonials: only real, owner-approved reviews */}
      {reviews.length > 0 && (
        <section className="py-24" aria-labelledby="reviews-heading">
          <Container width="wide" className="flex flex-col gap-12">
            <Reveal>
              <SectionHeading
                align="center"
                eyebrow="Kind words"
                title={<span id="reviews-heading">From our collectors</span>}
              />
            </Reveal>
            <div className="grid gap-6 md:grid-cols-3">
              {reviews.slice(0, 3).map((r, i) => (
                <Reveal
                  as="article"
                  key={r.id}
                  delay={i * 0.1}
                  className="flex flex-col gap-5 rounded-card bg-ink-900/60 p-8 border-hairline"
                >
                  <p
                    aria-label={`${r.rating} out of 5 stars`}
                    className="tracking-[0.3em] text-gold-400"
                  >
                    {"★".repeat(r.rating)}
                    <span className="text-ink-600">{"★".repeat(5 - r.rating)}</span>
                  </p>
                  <blockquote className="font-display text-2xl leading-snug text-cream-50">
                    “{r.body}”
                  </blockquote>
                  <p className="mt-auto text-sm text-cream-400">
                    {r.displayName} · {r.petName}, {r.styleName}
                  </p>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* FAQ */}
      <section className="py-24" aria-labelledby="faq-heading">
        <Container width="narrow" className="flex flex-col gap-12">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Questions"
              title={<span id="faq-heading">Before you commission</span>}
            />
          </Reveal>
          <Reveal>
            <Faq />
          </Reveal>
        </Container>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden py-32">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(108_69_216/0.25),transparent_65%)]"
        />
        <Container className="flex flex-col items-center gap-8 text-center">
          <Reveal className="flex flex-col items-center gap-8">
            <h2 className="text-display-lg">
              Ready to see them <em className="animate-shimmer text-iridescent">dream</em>?
            </h2>
            <ButtonLink href="/order" size="lg">
              Commission your pet
            </ButtonLink>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
