import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/**
 * Web app manifest: makes the store installable as an app on Android
 * (Chrome, Samsung Internet) and desktop. iPhone uses the appleWebApp
 * metadata in the root layout plus apple-icon.png.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${siteConfig.name}: Surreal Pet Portraits`,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#07060b",
    theme_color: "#07060b",
    categories: ["shopping", "lifestyle", "photo"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Long-press the app icon on Android for these.
    shortcuts: [
      { name: "Commission your pet", short_name: "Order", url: "/order?source=app-shortcut" },
      { name: "Track my order", short_name: "Track", url: "/track?source=app-shortcut" },
      { name: "Gallery", url: "/gallery?source=app-shortcut" },
    ],
  };
}
