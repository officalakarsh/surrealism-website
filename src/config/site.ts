/**
 * Brand and business settings in one place.
 * The brand name is a placeholder: change it here and it updates site-wide.
 */
export const siteConfig = {
  name: "Somnia Pets",
  shortName: "Somnia",
  tagline: "Your pet, reimagined as a dream.",
  description:
    "Commission a museum-quality surreal portrait of your pet: hand-directed AI artwork, approved by you, printed, framed and shipped to your door.",
  /** Prefix for human-readable order numbers. */
  orderNumberPrefix: "SOM",
  currency: "USD",
  locale: "en-US",
  /** Public contact address shown on the site. Placeholder. */
  contactEmail: "hello@somnia.example",
  social: {
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
  },
} as const;

/** Main navigation, shared by header, mobile menu and footer. */
export const mainNav = [
  { href: "/gallery", label: "Gallery" },
  { href: "/styles", label: "Styles" },
  { href: "/pricing", label: "Pricing & sizes" },
  { href: "/about", label: "About" },
  { href: "/track", label: "Track order" },
] as const;

export const legalNav = [
  { href: "/shipping-returns", label: "Shipping & returns" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/contact", label: "Contact" },
] as const;

/** Business rules from the project brief. Values marked PLACEHOLDER need the owner's numbers. */
export const businessRules = {
  /** Free revisions per order; later revisions are paid. */
  freeRevisions: 2,
  /** PLACEHOLDER: price of each extra revision, in minor units. */
  paidRevisionFeeCents: 1500,
  /** PLACEHOLDER: days the owner needs to create the first preview. */
  creationDays: { min: 2, max: 4 },
  /** Country the store ships "domestically" to (used for estimates and fallbacks). */
  homeCountry: "US",
  /** PLACEHOLDER: transit days after the printer dispatches. */
  shippingDays: {
    domestic: { min: 3, max: 7 },
    international: { min: 7, max: 14 },
  },
  /**
   * PLACEHOLDER: shipping price used only when a live quote from the printer
   * is unavailable. Shipping is charged at cost (passed through).
   */
  fallbackShippingCents: { domestic: 1200, international: 2900 },
  uploads: {
    minPhotos: 1,
    maxPhotos: 5,
    /** Generous cap so phone photos straight from the camera always fit. */
    maxBytes: 50 * 1024 * 1024,
    /**
     * Any common photo format, including iPhone HEIC/HEIF. There is deliberately
     * no minimum resolution: every photo is accepted and the artist follows up
     * personally if a photo is too blurry to work from.
     */
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "image/avif", "image/gif"],
  },
  /** Minimum DPI for a final print file at the ordered size. */
  printDpi: 300,
} as const;

/** Countries the store ships to (ISO alpha-2 -> name). Extend as the printer allows. */
export const shippingCountries: Record<string, string> = {
  US: "United States",
  CA: "Canada",
  GB: "United Kingdom",
  IE: "Ireland",
  AU: "Australia",
  NZ: "New Zealand",
  DE: "Germany",
  FR: "France",
  NL: "Netherlands",
  BE: "Belgium",
  ES: "Spain",
  IT: "Italy",
  SE: "Sweden",
  DK: "Denmark",
  NO: "Norway",
  FI: "Finland",
  AT: "Austria",
  CH: "Switzerland",
  IN: "India",
};

export const petTypeLabels = {
  DOG: "Dog",
  CAT: "Cat",
  RABBIT: "Rabbit",
  BIRD: "Bird",
  HORSE: "Horse",
  REPTILE: "Reptile",
  OTHER: "Other",
} as const;

export const productTypeLabels = {
  FRAMED_PRINT: "Framed fine-art print",
  CANVAS: "Gallery canvas",
} as const;

export const frameColorLabels: Record<string, string> = {
  black: "Matte black",
  white: "Gallery white",
  natural: "Natural oak",
};
