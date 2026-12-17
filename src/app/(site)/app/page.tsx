import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { InstallAppButton } from "@/components/pwa/install-app-button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Get the app",
  description: `Install ${siteConfig.name} on your Android phone or iPhone: home-screen icon, full screen, one tap to track your order.`,
};

const benefits = [
  ["One tap away", "Opens from your home screen like any other app, full screen, no browser bars."],
  ["Follow your portrait", "Check your preview, approve it and track delivery in seconds."],
  ["Always up to date", "No app-store updates to install: you always get the latest version."],
  ["Light and private", "Takes almost no space and asks for no special permissions."],
] as const;

/** Install instructions for Android, iPhone/iPad and desktop (the store is a PWA). */
export default function AppPage() {
  return (
    <>
      <PageHeader
        eyebrow="Android & iPhone"
        title="Somnia in your pocket"
        description="Add the store to your home screen. It installs in seconds, straight from your browser, with no app store needed."
        width="narrow"
      />
      <Container width="narrow" className="flex flex-col gap-16 pb-24">
        <div className="flex justify-center">
          <InstallAppButton className="px-6 py-3 text-base" />
        </div>

        <ul className="grid gap-6 sm:grid-cols-2">
          {benefits.map(([title, body]) => (
            <li key={title} className="rounded-card border-hairline bg-ink-900/40 p-6">
              <p className="font-display text-2xl text-cream-50">{title}</p>
              <p className="mt-2 text-sm text-cream-300">{body}</p>
            </li>
          ))}
        </ul>

        <section id="android" aria-labelledby="android-h" className="scroll-mt-28">
          <h2 id="android-h" className="font-display text-3xl text-cream-50">
            Android
          </h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-cream-200">
            <li>Open this site in Chrome (or Samsung Internet).</li>
            <li>
              Tap <strong>Install the app</strong> above, or open the browser menu (⋮) and choose{" "}
              <strong>Install app</strong> / <strong>Add to Home screen</strong>.
            </li>
            <li>Confirm. The {siteConfig.name} icon appears with your other apps.</li>
          </ol>
        </section>

        <section id="iphone" aria-labelledby="iphone-h" className="scroll-mt-28">
          <h2 id="iphone-h" className="font-display text-3xl text-cream-50">
            iPhone & iPad
          </h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-cream-200">
            <li>Open this site in Safari.</li>
            <li>
              Tap the <strong>Share</strong> button (the square with an arrow pointing up).
            </li>
            <li>
              Scroll down and tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.
            </li>
          </ol>
          <p className="mt-3 text-sm text-cream-400">
            On iOS 16.4 or later this also works from Chrome and Edge via their share menu.
          </p>
        </section>

        <section id="desktop" aria-labelledby="desktop-h" className="scroll-mt-28">
          <h2 id="desktop-h" className="font-display text-3xl text-cream-50">
            Computer
          </h2>
          <p className="mt-4 text-cream-200">
            In Chrome or Edge, click the install icon at the right of the address bar, or use the button
            above.
          </p>
        </section>
      </Container>
    </>
  );
}
