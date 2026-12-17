"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import { ButtonLink } from "@/components/ui/button";
import { mainNav } from "@/config/site";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";

/** Sticky header: transparent over the hero, glassy once the page scrolls. */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        // pt: clear the iPhone notch / status bar in the installed app.
        "fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-[background-color,backdrop-filter,border-color] duration-500",
        scrolled || open
          ? "border-b border-gold-400/10 bg-ink-950/75 backdrop-blur-xl"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-18 max-w-[90rem] items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {/* usePathname is request data on dynamic routes, so it needs a Suspense boundary. */}
          <Suspense fallback={<NavLinks pathname="" />}>
            <ActiveNavLinks />
          </Suspense>
        </nav>
        <div className="flex items-center gap-3">
          <ButtonLink href="/order" size="sm" className="hidden sm:inline-flex">
            Commission your pet
          </ButtonLink>
          <button
            type="button"
            className="relative h-10 w-10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span
              className={cn(
                "absolute right-2 left-2 h-px bg-cream-50 transition-all duration-300",
                open ? "top-1/2 rotate-45" : "top-[14px]",
              )}
            />
            <span
              className={cn(
                "absolute top-1/2 right-2 left-2 h-px bg-cream-50 transition-opacity",
                open && "opacity-0",
              )}
            />
            <span
              className={cn(
                "absolute right-2 left-2 h-px bg-cream-50 transition-all duration-300",
                open ? "top-1/2 -rotate-45" : "bottom-[14px]",
              )}
            />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-gold-400/10 bg-ink-950/95 px-6 pt-8 pb-10 lg:hidden"
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="border-b border-ink-700 py-4 font-display text-3xl text-cream-50"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <ButtonLink href="/order" size="lg" className="mt-10 w-full" onClick={() => setOpen(false)}>
          Commission your pet
        </ButtonLink>
        <div className="mt-8 flex justify-center">
          <InstallAppButton onDone={() => setOpen(false)} />
        </div>
      </div>
    </header>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string }) {
  return mainNav.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={pathname.startsWith(item.href) ? "page" : undefined}
      className={cn(
        "text-sm tracking-wide transition-colors hover:text-gold-300",
        pathname.startsWith(item.href) ? "text-gold-300" : "text-cream-200",
      )}
    >
      {item.label}
    </Link>
  ));
}
