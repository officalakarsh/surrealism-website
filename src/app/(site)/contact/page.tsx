import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a commission or your order? We'd love to hear from you.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Say hello"
        description={
          <>
            Questions about a commission, a gift, or your order? Send us a note or email{" "}
            <a
              className="text-gold-300 underline underline-offset-4"
              href={`mailto:${siteConfig.contactEmail}`}
            >
              {siteConfig.contactEmail}
            </a>
            .
          </>
        }
        width="narrow"
      />
      <Container width="narrow" className="pb-24">
        <ContactForm />
      </Container>
    </>
  );
}
