import type { Metadata } from "next";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/ui/container";
import { TrackForm } from "./track-form";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Lost your order link? We'll email it to you again.",
};

export default function TrackPage() {
  return (
    <>
      <PageHeader
        eyebrow="Track order"
        title="Find your order"
        description="Your order page (with previews, approval and tracking) lives at the private link in your confirmation email. Lost it? We'll send it again."
        width="narrow"
      />
      <Container width="narrow" className="pb-24">
        <TrackForm />
      </Container>
    </>
  );
}
