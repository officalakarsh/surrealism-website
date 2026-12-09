import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

/** Standard top-of-page heading for inner pages (clears the fixed header). */
export function PageHeader({
  eyebrow,
  title,
  description,
  width = "wide",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  width?: "narrow" | "default" | "wide";
}) {
  return (
    <Container width={width} className="pt-36 pb-12 sm:pt-44">
      <Reveal>
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={description} />
      </Reveal>
    </Container>
  );
}
