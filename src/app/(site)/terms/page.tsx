import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { LegalDraftNotice, Prose } from "@/components/site/prose";
import { businessRules, siteConfig } from "@/config/site";
import { Price } from "@/components/currency/price";
import { localPrices } from "@/lib/currency";
import { getRates } from "@/server/currency";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Terms of service" width="narrow" />
      <Prose>
        <LegalDraftNotice />
        <h2>1. Commissions</h2>
        <p>
          When you place an order, you commission {siteConfig.name} to create an original artwork
          based on your photos and instructions. Artworks are created by our artist with the help of
          AI image tools and are interpretive: likeness and style may vary from the photos.
        </p>
        <h2>2. Your photos</h2>
        <p>
          You confirm you own or have permission to use the photos you upload, and you allow us to
          use them solely to create your artwork.
        </p>
        <h2>3. Previews and revisions</h2>
        <p>
          We send a watermarked preview before printing. Your order includes{" "}
          {businessRules.freeRevisions} free revisions; further revisions cost{" "}
          <Price amounts={localPrices(businessRules.paidRevisionFeeCents, getRates())} /> each (charged in your
          order&apos;s currency). Approving the preview authorises
          printing, after which changes are no longer possible.
        </p>
        <h2>4. Ownership and use</h2>
        <p>
          You receive the physical print for personal, non-commercial use. We retain copyright in
          the artwork and may show it in our gallery and marketing only if you gave permission.
        </p>
        <h2>5. Prices and payment</h2>
        <p>
          Prices are shown in US dollars, or in Indian rupees for visitors in India (detected from
          your network location), and include the artwork and print. At checkout you pay in the
          currency of the shipping country: rupees for delivery in India, US dollars elsewhere.
          Rupee prices are converted from our dollar prices at a rate we set and update from time to
          time; the price you see at checkout is the price you pay. Shipping and any applicable taxes are shown at
          checkout. Payment is taken securely by Stripe by card, Apple Pay or Google Pay.
        </p>
        <h2>6. Returns</h2>
        <p>
          Custom items are non-returnable. Damaged or faulty items are reprinted free of charge (see{" "}
          <a href="/shipping-returns">Shipping &amp; returns</a>).
        </p>
        <h2>7. Liability</h2>
        <p>
          Our liability is limited to the amount you paid for the order, to the extent permitted by
          law.
        </p>
        <h2>8. Contact</h2>
        <p>
          Questions? Email{" "}
          <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
        </p>
      </Prose>
    </>
  );
}
