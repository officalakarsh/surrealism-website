import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArtImage } from "@/components/art/art-image";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Frame } from "@/components/ui/frame";
import { getGallery, getStyleBySlug, getStyles } from "@/server/catalog";

export async function generateStaticParams() {
  const styles = await getStyles();
  return styles.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/styles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const style = await getStyleBySlug(slug);
  if (!style) return {};
  return { title: `${style.name} style`, description: style.tagline ?? style.description };
}

export default async function StylePage({ params }: PageProps<"/styles/[slug]">) {
  const { slug } = await params;
  const [style, gallery] = await Promise.all([getStyleBySlug(slug), getGallery()]);
  if (!style) notFound();
  const examples = gallery.filter((g) => g.styleSlug === style.slug).slice(0, 6);

  return (
    <>
      <Container
        width="wide"
        className="grid items-center gap-14 pt-36 pb-20 sm:pt-44 lg:grid-cols-2"
      >
        <Reveal className="flex flex-col gap-6">
          <p className="text-xs tracking-eyebrow text-gold-400 uppercase">Style</p>
          <h1 className="text-display-xl">{style.name}</h1>
          {style.tagline && (
            <p className="font-display text-2xl text-gold-200 italic">{style.tagline}</p>
          )}
          <p className="max-w-xl text-lg leading-relaxed text-cream-300">{style.description}</p>
          <div>
            <ButtonLink href={`/order?style=${style.slug}`} size="lg">
              Commission in {style.name}
            </ButtonLink>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="mx-auto w-full max-w-md">
          <Frame tone="gold" className="animate-float">
            <div className="relative aspect-[3/4]">
              <ArtImage
                image={style.cover}
                alt={`${style.name} example`}
                priority
                sizes="(min-width: 1024px) 40vw, 90vw"
              />
            </div>
          </Frame>
        </Reveal>
      </Container>

      {examples.length > 0 && (
        <Container width="wide" className="pb-24">
          <h2 className="mb-8 text-display-sm">More in {style.name}</h2>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
            {examples.map((g) => (
              <figure key={g.id} className="overflow-hidden rounded-card border-hairline">
                <div className="relative aspect-[3/4]">
                  <ArtImage image={g.image} alt={g.title} sizes="(min-width: 768px) 33vw, 50vw" />
                </div>
                <figcaption className="px-3 py-2 text-sm text-cream-300">{g.title}</figcaption>
              </figure>
            ))}
          </div>
        </Container>
      )}
    </>
  );
}
