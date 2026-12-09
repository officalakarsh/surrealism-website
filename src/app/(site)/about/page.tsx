import type { Metadata } from "next";
import { DreamArt } from "@/components/art/dream-art";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/site/page-header";
import { Prose } from "@/components/site/prose";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Frame } from "@/components/ui/frame";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `The studio behind ${siteConfig.name}: surreal portraits that celebrate the animals we love.`,
};

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About" title="Where pets go when they dream" width="narrow" />
      <Container width="narrow" className="pb-12">
        <Reveal>
          <Frame tone="gold" className="mx-auto w-2/3 max-w-xs animate-float">
            <div className="aspect-[3/4]">
              <DreamArt seed="cosmic:cat:about" />
            </div>
          </Frame>
        </Reveal>
      </Container>
      <Prose>
        <p>
          {siteConfig.name} began with a simple question: if our pets could dream us a portrait of
          themselves, what would it look like? Probably not a studio backdrop. More likely a moonlit
          island, a velvet throne, or a sky full of fish.
        </p>
        <p>
          Every commission is directed by an artist. We study your photos for the details that make
          your companion who they are, then use AI image tools as a brush, not an autopilot,
          shaping, refining and finishing each piece until it feels unmistakably theirs.
        </p>
        <h2>Made to order, never mass-produced</h2>
        <p>
          We hold no stock. Once you approve your preview, your artwork is printed on demand by our
          fine-art printing partner using archival inks, framed by hand, and shipped straight to
          you, often from a facility in your own region to cut transit time and emissions.
        </p>
        <h2>You approve everything</h2>
        <p>
          Nothing is printed until you say so. You get a watermarked preview and two free revisions,
          and if your print is ever damaged in transit, we reprint it free.
        </p>
        <div className="mt-10">
          <ButtonLink href="/order" size="lg">
            Commission your pet
          </ButtonLink>
        </div>
      </Prose>
    </>
  );
}
