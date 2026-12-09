import Image from "next/image";
import type { ImageRef } from "@/server/catalog";
import { cn } from "@/lib/cn";
import { DreamArt } from "./dream-art";

interface ArtImageProps {
  image: ImageRef;
  alt: string;
  /** Responsive sizes hint for next/image, e.g. "(min-width: 768px) 33vw, 100vw". */
  sizes?: string;
  priority?: boolean;
  variant?: "art" | "photo";
  className?: string;
  hideLabel?: boolean;
}

/**
 * Renders a stored image through next/image (AVIF/WebP, responsive), or
 * generated sample art when there is no real image yet. Fills its parent,
 * which must be positioned and sized (e.g. "relative aspect-[3/4]").
 */
export function ArtImage({
  image,
  alt,
  sizes = "100vw",
  priority,
  variant,
  className,
  hideLabel,
}: ArtImageProps) {
  if (image.kind === "placeholder") {
    return (
      <div className={cn("absolute inset-0", className)}>
        <DreamArt seed={image.seed} variant={variant} title={alt} hideLabel={hideLabel} />
      </div>
    );
  }
  return (
    <Image
      src={image.src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
    />
  );
}
