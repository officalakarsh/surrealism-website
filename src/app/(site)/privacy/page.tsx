import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { LegalDraftNotice, Prose } from "@/components/site/prose";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Privacy policy" width="narrow" />
      <Prose>
        <LegalDraftNotice />
        <p>
          This policy explains what personal data {siteConfig.name} collects, why, and your rights.
        </p>
        <h2>What we collect</h2>
        <ul>
          <li>Order details: your name, email, phone (optional) and shipping address.</li>
          <li>The photos of your pet you upload, your notes, and the artwork we create.</li>
          <li>
            Payment confirmation from our payment processor. We never see or store your card
            details.
          </li>
          <li>Analytics data about how the site is used, only if you accept analytics cookies.</li>
        </ul>
        <h2>Why we use it</h2>
        <ul>
          <li>To create, print and deliver your order and to email you about it.</li>
          <li>
            To show your artwork in our public gallery, only if you gave permission at checkout.
          </li>
          <li>To improve the site (analytics, with consent).</li>
        </ul>
        <h2>Who we share it with</h2>
        <p>
          Only the service providers needed to run the store: payment processing (Stripe), our print
          and fulfillment partner (for printing and delivery), email delivery, secure file storage,
          hosting, error monitoring and, with consent, analytics (Google Analytics).
        </p>
        <h2>How long we keep it</h2>
        <p>
          Order records are kept as long as required for accounting and tax purposes. Your uploaded
          photos are private, never published, and can be deleted on request once your order is
          complete.
        </p>
        <h2>Your rights</h2>
        <p>
          You can ask to access, correct or delete your personal data, or withdraw gallery or
          analytics consent at any time, by emailing{" "}
          <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
        </p>
        <h2>Cookies</h2>
        <p>
          We use essential cookies to make the site work (for example, keeping your uploads tied to
          your order). Analytics cookies are only set after you accept them in the cookie banner.
        </p>
      </Prose>
    </>
  );
}
