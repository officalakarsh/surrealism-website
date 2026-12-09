import type { Metadata } from "next";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Frame } from "@/components/ui/frame";
import { SectionHeading } from "@/components/ui/section-heading";
import { colors } from "@/styles/tokens";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

/** Internal reference page that shows every token and base component. */
export default function StyleguidePage() {
  return (
    <main id="main" className="py-20">
      <Container className="flex flex-col gap-20">
        <SectionHeading
          as="h1"
          eyebrow="Internal"
          title="Design system"
          description="Tokens live in src/styles/tokens.css (styling) and src/styles/tokens.ts (JS). Components live in src/components/ui."
        />

        <section className="flex flex-col gap-6">
          <h2 className="text-display-sm">Colour</h2>
          {Object.entries(colors).map(([family, shades]) => (
            <div key={family} className="flex flex-col gap-2">
              <p className="text-sm tracking-eyebrow text-cream-400 uppercase">{family}</p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {Object.entries(shades).map(([shade, hex]) => (
                  <div key={shade} className="flex flex-col gap-1.5">
                    <div
                      className="aspect-[4/3] rounded-card border-hairline"
                      style={{ backgroundColor: hex }}
                    />
                    <p className="text-xs text-cream-300">
                      {shade} <span className="text-cream-400">{hex}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-display-sm">Typography</h2>
          <p className="text-display-xl">Display XL</p>
          <p className="font-display text-display-lg italic">Display LG italic</p>
          <p className="font-display text-display-md">Display MD</p>
          <p className="font-display text-display-sm">Display SM</p>
          <p className="max-w-2xl text-lg leading-relaxed text-cream-200">
            Body (Inter). Upload a few photos of your companion, choose a dream-world, and we craft
            a one-of-a-kind surreal portrait, framed and delivered to your door.
          </p>
          <p className="text-display-md">
            <span className="animate-shimmer text-iridescent">Iridescent accent</span>
          </p>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-display-sm">Buttons</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Button size="lg">Commission your pet</Button>
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <ButtonLink href="/" variant="ghost">
              Ghost link
            </ButtonLink>
            <Button disabled>Disabled</Button>
          </div>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-display-sm">Frames</h2>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-5">
            {(["black", "white", "natural", "gold", "none"] as const).map((tone) => (
              <div key={tone} className="flex flex-col items-center gap-3">
                <Frame tone={tone} className="w-full animate-float">
                  <div
                    className="aspect-[3/4] w-full"
                    style={{
                      background:
                        "radial-gradient(circle at 30% 30%, #ab90ff, transparent 55%), radial-gradient(circle at 70% 70%, #55d9c9, transparent 50%), linear-gradient(160deg, #1f1b2c, #07060b)",
                    }}
                  />
                </Frame>
                <p className="text-xs tracking-eyebrow text-cream-400 uppercase">{tone}</p>
              </div>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
