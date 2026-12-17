import type { Metadata, Viewport } from "next";
import { currencyBootScript } from "@/components/currency/price";
import { GrainOverlay } from "@/components/effects/grain-overlay";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker-registration";
import { siteConfig } from "@/config/site";
import { cormorant, inter } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: `${siteConfig.name}: Surreal Pet Portraits`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    siteName: siteConfig.name,
    type: "website",
  },
  applicationName: siteConfig.name,
  // iPhone / iPad home-screen app (Safari ignores most of the web manifest).
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#07060b",
  colorScheme: "dark",
  // Draw under the iPhone notch in the installed app; padding uses safe-area insets.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the boot script sets data-currency before React hydrates.
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: currencyBootScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only z-[90] rounded-pill bg-gold-400 px-4 py-2 text-ink-950 focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to content
        </a>
        {children}
        <GrainOverlay />
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
