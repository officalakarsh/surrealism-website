/**
 * Brand and business settings in one place.
 * BRAND_NAME is a placeholder: change it here and it updates site-wide.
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
} as const;

/** Business rules from the project brief. */
export const businessRules = {
  /** Free revisions per order; later revisions are paid. */
  freeRevisions: 2,
  /** Price of each extra revision, in minor units. Placeholder: confirm with owner. */
  paidRevisionFeeCents: 1500,
  /** Days the owner needs to create the first preview (used for estimates). */
  creationDays: { min: 2, max: 4 },
  uploads: {
    minPhotos: 1,
    maxPhotos: 5,
    maxBytes: 20 * 1024 * 1024,
    /** Shortest side, in pixels, so the face has enough detail. */
    minShortSidePx: 800,
    acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"],
  },
  /** Minimum DPI for a final print file at the ordered size. */
  printDpi: 300,
} as const;
