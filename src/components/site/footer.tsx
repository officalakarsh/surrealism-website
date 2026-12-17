import Link from "next/link";
import { PaymentBadges } from "@/components/payments/payment-badges";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import { Container } from "@/components/ui/container";
import { legalNav, mainNav, siteConfig } from "@/config/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="relative mt-auto border-t border-gold-400/10 bg-ink-950/60">
      <Container width="wide" className="grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-4">
          <Logo />
          <p className="text-sm leading-relaxed text-cream-300">{siteConfig.description}</p>
          <p className="text-sm text-cream-400">
            <a href={`mailto:${siteConfig.contactEmail}`} className="hover:text-gold-300">
              {siteConfig.contactEmail}
            </a>
          </p>
          <PaymentBadges className="mt-2" />
          <InstallAppButton className="self-start" />
        </div>
        <nav aria-label="Explore" className="flex flex-col gap-3 text-sm">
          <p className="text-xs tracking-eyebrow text-gold-400 uppercase">Explore</p>
          <Link href="/order" className="text-cream-200 hover:text-gold-300">
            Commission your pet
          </Link>
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} className="text-cream-200 hover:text-gold-300">
              {item.label}
            </Link>
          ))}
          <Link href="/app" className="text-cream-200 hover:text-gold-300">
            Get the app
          </Link>
        </nav>
        <nav aria-label="Help" className="flex flex-col gap-3 text-sm">
          <p className="text-xs tracking-eyebrow text-gold-400 uppercase">Help</p>
          {legalNav.map((item) => (
            <Link key={item.href} href={item.href} className="text-cream-200 hover:text-gold-300">
              {item.label}
            </Link>
          ))}
        </nav>
      </Container>
      <Container
        width="wide"
        className="flex flex-col gap-2 border-t border-ink-700 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-xs text-cream-400 sm:flex-row sm:justify-between"
      >
        <p>© {siteConfig.name}. Every portrait is one of a kind.</p>
        <p>Printed and framed on demand. Ships worldwide.</p>
      </Container>
    </footer>
  );
}
