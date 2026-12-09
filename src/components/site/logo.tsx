import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/** Wordmark with a small crescent-eye mark. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label={`${siteConfig.name} home`}
    >
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 text-gold-400 transition-transform duration-700 ease-dream group-hover:rotate-[20deg]"
        aria-hidden
      >
        <circle
          cx="16"
          cy="16"
          r="14.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.6"
        />
        <path d="M21 6.5a10 10 0 1 0 0 19 12 12 0 0 1 0-19Z" fill="currentColor" />
        <circle cx="20" cy="16" r="2.2" fill="var(--color-violet-300)" />
      </svg>
      <span className="font-display text-2xl tracking-wide text-cream-50">{siteConfig.name}</span>
    </Link>
  );
}
