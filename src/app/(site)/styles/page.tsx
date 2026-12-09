import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { PageHeader } from "@/components/site/page-header";
import { StyleCard } from "@/components/styles/style-card";
import { Container } from "@/components/ui/container";
import { getStyles } from "@/server/catalog";

export const metadata: Metadata = {
  title: "Styles",
  description:
    "Dreamscape, Cosmic, Melting Clocks, Royal Surreal, Underwater and Floral Fantasy: choose your pet's dream-world.",
};

export default async function StylesPage() {
  const styles = await getStyles();
  return (
    <>
      <PageHeader
        eyebrow="Styles"
        title="Six dream-worlds"
        description="Each style has its own palette, light and mood. Not sure? Pick the one that feels most like your pet; we'll do the rest."
      />
      <Container width="wide" className="grid gap-5 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {styles.map((style, i) => (
          <Reveal key={style.id} delay={(i % 3) * 0.1}>
            <StyleCard style={style} priority={i < 3} />
          </Reveal>
        ))}
      </Container>
    </>
  );
}
