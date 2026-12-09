import Link from "next/link";
import { ArtImage } from "@/components/art/art-image";
import type { StyleSummary } from "@/server/catalog";

export function StyleCard({ style, priority }: { style: StyleSummary; priority?: boolean }) {
  return (
    <Link
      href={`/styles/${style.slug}`}
      className="group relative block overflow-hidden rounded-card bg-ink-900 border-hairline"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <ArtImage
          image={style.cover}
          alt={`${style.name} style example`}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="transition-transform duration-[1.4s] ease-dream group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5">
        <h3 className="text-display-sm transition-colors group-hover:text-gold-200">
          {style.name}
        </h3>
        {style.tagline && <p className="text-sm text-cream-300">{style.tagline}</p>}
      </div>
    </Link>
  );
}
