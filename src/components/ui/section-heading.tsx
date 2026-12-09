import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  /** Small uppercase label above the title. */
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  /** Heading level. Pick the one that fits the page outline. */
  as?: "h1" | "h2" | "h3";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow && (
        <p className="text-xs font-medium tracking-eyebrow text-gold-400 uppercase">{eyebrow}</p>
      )}
      <Heading className={Heading === "h1" ? "text-display-lg" : "text-display-md"}>
        {title}
      </Heading>
      {description && (
        <p className={cn("max-w-2xl text-base leading-relaxed text-cream-300 sm:text-lg")}>
          {description}
        </p>
      )}
    </div>
  );
}
