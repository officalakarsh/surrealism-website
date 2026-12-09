import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

/** Long-form text styling for legal and editorial pages. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <Container
      width="narrow"
      className="pb-24 text-cream-200 [&_a]:text-gold-300 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:text-display-sm [&_li]:mb-2 [&_p]:mb-5 [&_p]:leading-relaxed [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6"
    >
      {children}
    </Container>
  );
}

/** Shown on legal pages until the owner has them reviewed. */
export function LegalDraftNotice() {
  return (
    <p className="mb-10 rounded-card border border-warning/40 bg-warning/10 p-4 text-sm text-cream-100">
      Template text: review with a legal professional and fill in your business details before
      launch.
    </p>
  );
}
