import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DreamArt } from "@/components/art/dream-art";
import { Reveal } from "@/components/motion/reveal";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import { PhoneMockup } from "@/components/pwa/phone-mockup";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Frame } from "@/components/ui/frame";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Get the app",
  description: `Install ${siteConfig.name} on your Android phone or iPhone: home-screen icon, full screen, one tap to follow your portrait.`,
};

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-7 w-7 text-gold-400" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
);

const BENEFITS = [
  {
    title: "One tap away",
    body: "Opens from your home screen like any other app: full screen, no browser bars.",
    icon: icon(
      <>
        <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
        <path d="M10.5 18.5h3" />
      </>,
    ),
  },
  {
    title: "Follow your portrait",
    body: "See your preview the moment it's ready, approve it and track delivery in seconds.",
    icon: icon(
      <>
        <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.8" />
      </>,
    ),
  },
  {
    title: "Always up to date",
    body: "No app-store updates to install. You always have the latest version.",
    icon: icon(
      <>
        <path d="M20 12a8 8 0 1 1-2.34-5.66" />
        <path d="M20 4v4.5h-4.5" />
      </>,
    ),
  },
  {
    title: "Light and private",
    body: "Takes almost no space and asks for no special permissions.",
    icon: icon(
      <>
        <path d="M12 2.8 4.5 5.8v5.6c0 4.6 3.2 8.4 7.5 9.8 4.3-1.4 7.5-5.2 7.5-9.8V5.8L12 2.8Z" />
        <path d="m8.8 12 2.2 2.2 4.2-4.4" />
      </>,
    ),
  },
];

const PLATFORMS = [
  {
    id: "android",
    name: "Android",
    glyph: (
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden>
        <path d="M7.2 9.5h9.6a.9.9 0 0 1 .9.9v6.4a1.5 1.5 0 0 1-1.5 1.5h-.7v2.3a1.1 1.1 0 0 1-2.2 0v-2.3h-2.6v2.3a1.1 1.1 0 0 1-2.2 0v-2.3h-.7a1.5 1.5 0 0 1-1.5-1.5v-6.4a.9.9 0 0 1 .9-.9Zm-2.6 0a1.1 1.1 0 0 1 1.1 1.1v4.5a1.1 1.1 0 0 1-2.2 0v-4.5a1.1 1.1 0 0 1 1.1-1.1Zm14.8 0a1.1 1.1 0 0 1 1.1 1.1v4.5a1.1 1.1 0 0 1-2.2 0v-4.5a1.1 1.1 0 0 1 1.1-1.1ZM8.6 3.7l-.9-1.5a.3.3 0 1 1 .5-.3l.9 1.5A6.2 6.2 0 0 1 12 2.8c1 0 2 .2 2.9.6l.9-1.5a.3.3 0 1 1 .5.3l-.9 1.5a5.6 5.6 0 0 1 2.9 4.7H5.7a5.6 5.6 0 0 1 2.9-4.7ZM9.4 6.3a.7.7 0 1 0 0-1.4.7.7 0 0 0 0 1.4Zm5.2 0a.7.7 0 1 0 0-1.4.7.7 0 0 0 0 1.4Z" />
      </svg>
    ),
    steps: [
      <>Open this site in Chrome or Samsung Internet.</>,
      <>
        Tap <strong className="text-cream-50">Install the app</strong>, or open the browser menu (⋮) and choose{" "}
        <strong className="text-cream-50">Install app</strong>.
      </>,
      <>Confirm. {siteConfig.name} appears with your other apps.</>,
    ],
    note: null,
  },
  {
    id: "iphone",
    name: "iPhone & iPad",
    glyph: (
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden>
        <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 0 0-3.8-2c-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9a5 5 0 0 0-4.2 2.6c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5a10.3 10.3 0 0 0 1.4-2.9 4.5 4.5 0 0 1-2.6-4.1ZM13.9 5a4.5 4.5 0 0 0 1-3.3 4.6 4.6 0 0 0-3 1.6 4.3 4.3 0 0 0-1.1 3.1 3.8 3.8 0 0 0 3.1-1.4Z" />
      </svg>
    ),
    steps: [
      <>Open this site in Safari.</>,
      <>
        Tap <strong className="text-cream-50">Share</strong>, the square with an arrow pointing up.
      </>,
      <>
        Choose <strong className="text-cream-50">Add to Home Screen</strong>, then <strong className="text-cream-50">Add</strong>.
      </>,
    ],
    note: "On iOS 16.4 and later this also works from Chrome and Edge, through their share menu.",
  },
];

/** "Get the app": install the store as an app on Android, iPhone or desktop (it's a PWA). */
export default function AppPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden pt-32 pb-20 sm:pt-40 lg:min-h-[92svh] lg:pb-28">
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="hero-blob absolute top-10 -left-40 h-[34rem] w-[34rem] rounded-full bg-violet-600/30 blur-3xl" />
          <div className="hero-blob absolute top-1/3 -right-32 h-[30rem] w-[30rem] rounded-full bg-teal-500/20 blur-3xl [animation-delay:-6s]" />
          <div className="hero-blob absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-gold-500/15 blur-3xl [animation-delay:-11s]" />
          <div className="hero-stars absolute inset-0 opacity-60" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent" />
        </div>

        <Container width="wide" className="grid items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
          <Reveal className="flex flex-col items-start gap-7">
            <p className="text-xs font-medium tracking-eyebrow text-gold-400 uppercase">
              The app · Android &amp; iPhone
            </p>
            <h1 className="text-display-xl">
              Their dream world,
              <br />
              <em className="animate-shimmer text-iridescent font-display">in your pocket.</em>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-cream-300">
              Add {siteConfig.name} to your home screen. Watch your portrait come to life, approve
              the preview and follow it all the way to your door, in one tap.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <InstallAppButton variant="primary" size="lg" instructionsHref="#install" showInstalled />
              <ButtonLink href="#install" variant="ghost">
                How to install ↓
              </ButtonLink>
            </div>
            <p className="text-sm text-cream-400">Free · Installs in seconds · No app store needed</p>
          </Reveal>

          <div className="relative mx-auto w-full max-w-[20rem] sm:max-w-[22rem]">
            {/* Framed art floating behind the phone, like the home hero */}
            <div className="absolute top-12 -left-28 hidden w-44 -rotate-8 animate-float [animation-delay:-3s] sm:block" aria-hidden>
              <Frame tone="gold" mat={false}>
                <div className="aspect-[3/4]">
                  <DreamArt seed="floral-fantasy:cat:app" sizes="180px" hideLabel />
                </div>
              </Frame>
            </div>
            <div className="absolute -right-24 bottom-16 hidden w-36 rotate-6 animate-float [animation-delay:-5s] sm:block" aria-hidden>
              <Frame tone="white" mat={false}>
                <div className="aspect-[3/4]">
                  <DreamArt seed="underwater:dog:float" sizes="150px" hideLabel />
                </div>
              </Frame>
            </div>
            <div className="absolute inset-0 -z-10 scale-110 rounded-full bg-[radial-gradient(circle,rgb(226_189_101/0.18),transparent_65%)] blur-2xl" aria-hidden />
            <Reveal delay={0.15} className="relative animate-float">
              <PhoneMockup />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Benefits */}
      <section className="py-24 sm:py-32" aria-labelledby="why-heading">
        <Container width="wide">
          <Reveal>
            <SectionHeading
              eyebrow="Why install"
              title={<span id="why-heading">Everything about your portrait, one tap away</span>}
            />
          </Reveal>
          <ul className="mt-16 grid gap-px overflow-hidden rounded-card bg-gold-400/10 border-hairline sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((b, i) => (
              <Reveal as="li" key={b.title} delay={i * 0.12} className="flex flex-col gap-4 bg-ink-950 p-8">
                {b.icon}
                <h3 className="text-2xl">{b.title}</h3>
                <p className="leading-relaxed text-cream-300">{b.body}</p>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>

      {/* Install steps */}
      <section id="install" className="scroll-mt-24 py-24" aria-labelledby="install-heading">
        <Container width="wide" className="flex flex-col gap-14">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Install in seconds"
              title={<span id="install-heading">Three taps and it&apos;s yours</span>}
              description="No download from a store: your phone's browser installs it directly."
            />
          </Reveal>
          <div className="grid gap-6 lg:grid-cols-2">
            {PLATFORMS.map((p, pi) => (
              <Reveal
                as="article"
                key={p.id}
                delay={pi * 0.12}
                className="relative flex scroll-mt-28 flex-col gap-8 overflow-hidden rounded-card bg-ink-900/50 p-8 border-hairline sm:p-10"
              >
                <div id={p.id} className="absolute -top-28" aria-hidden />
                <div
                  aria-hidden
                  className="absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgb(108_69_216/0.22),transparent_70%)]"
                />
                <header className="flex items-center gap-4 text-cream-50">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-400/30 bg-ink-950 text-gold-300">
                    {p.glyph}
                  </span>
                  <h3 className="text-3xl">{p.name}</h3>
                </header>
                <ol className="flex flex-col gap-6">
                  {p.steps.map((step, i) => (
                    <li key={i} className="grid grid-cols-[3rem_1fr] items-baseline gap-2">
                      <span className="font-display text-4xl text-gold-400/80">0{i + 1}</span>
                      <p className="leading-relaxed text-cream-200">{step}</p>
                    </li>
                  ))}
                </ol>
                {p.note && <p className="mt-auto text-sm text-cream-400">{p.note}</p>}
              </Reveal>
            ))}
          </div>
          <Reveal>
            <p className="text-center text-sm text-cream-400">
              On a computer? In Chrome or Edge, click the install icon at the right of the address bar.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden py-32">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(108_69_216/0.25),transparent_65%)]"
        />
        <Container className="flex flex-col items-center gap-8 text-center">
          <Reveal className="flex flex-col items-center gap-8">
            <h2 className="text-display-lg">
              One tap to their <em className="animate-shimmer text-iridescent">dream</em>.
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <InstallAppButton variant="primary" size="lg" instructionsHref="#install" />
              <ButtonLink href="/order" size="lg" variant="secondary">
                Commission your pet
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
