import type { Metadata } from "next";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "You're offline",
  robots: { index: false },
};

/** Shown by the service worker when the app is opened without a connection. */
export default function OfflinePage() {
  return (
    <Container width="narrow" className="flex flex-col items-center gap-6 py-32 text-center">
      <p className="text-xs tracking-[0.3em] text-gold-400 uppercase">No connection</p>
      <h1 className="font-display text-display-md text-cream-50">Lost somewhere between dreams</h1>
      <p className="max-w-md text-cream-300">
        You&apos;re offline. Pages you&apos;ve visited before still open; everything else will be back as
        soon as you reconnect.
      </p>
      {/* A plain link so it always does a full reload attempt. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load is the point when offline */}
      <a href="/" className="rounded-pill bg-gold-400 px-6 py-3 text-sm font-medium text-ink-950">
        Try again
      </a>
    </Container>
  );
}
