import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { LegalDraftNotice, Prose } from "@/components/site/prose";
import { businessRules, shippingCountries, siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Shipping & returns",
  description: "Delivery times, shipping destinations and our damaged-item reprint promise.",
};

export default function ShippingReturnsPage() {
  const { creationDays, shippingDays } = businessRules;
  return (
    <>
      <PageHeader eyebrow="Help" title="Shipping & returns" width="narrow" />
      <Prose>
        <LegalDraftNotice />
        <h2>Timeline</h2>
        <ul>
          <li>
            Your first preview: usually within {creationDays.min}–{creationDays.max} days of
            ordering.
          </li>
          <li>Printing and framing: typically 2–5 days after you approve your preview.</li>
          <li>
            Delivery: {shippingDays.domestic.min}–{shippingDays.domestic.max} days within the US,{" "}
            {shippingDays.international.min}–{shippingDays.international.max} days internationally.
          </li>
        </ul>
        <p>You will receive tracking details by email as soon as your order ships.</p>
        <h2>Where we ship</h2>
        <p>{Object.values(shippingCountries).join(", ")}.</p>
        <h2>Shipping costs</h2>
        <p>
          Shipping is charged at cost and shown at checkout before you pay. Import duties or taxes
          in your country, if any, are your responsibility.
        </p>
        <h2>Returns</h2>
        <p>
          Every portrait is custom-made for you, so we cannot accept returns or exchanges for change
          of mind. That is why we send a preview and include two free revisions before printing.
        </p>
        <h2>Damaged or faulty items</h2>
        <p>
          If your order arrives damaged or with a printing fault, email us at{" "}
          <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a> within 14 days
          of delivery with your order number and a photo of the damage (and the packaging). We will
          reprint and reship it free of charge.
        </p>
        <h2>Cancellations</h2>
        <p>
          You can cancel for a full refund before we send your first preview. After that, the
          creative work has begun; contact us and we will do our best to help.
        </p>
      </Prose>
    </>
  );
}
