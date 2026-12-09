import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

/**
 * Phase 1 placeholder. Phase 2 replaces this with the full home page
 * (looping surreal hero, how it works, gallery, testimonials, FAQ).
 */
export default function HomePage() {
  return (
    <main id="main" className="flex flex-1 items-center py-24">
      <Container className="flex flex-col items-center gap-8 text-center">
        <p className="text-xs font-medium tracking-eyebrow text-gold-400 uppercase">
          {siteConfig.name}
        </p>
        <h1 className="text-display-xl">
          Your pet, <em className="animate-shimmer text-iridescent">reimagined</em>
          <br /> as a dream.
        </h1>
        <p className="max-w-xl text-lg text-cream-300">{siteConfig.description}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <ButtonLink href="/styleguide" size="lg">
            Preview the design system
          </ButtonLink>
        </div>
      </Container>
    </main>
  );
}
