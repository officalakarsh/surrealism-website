import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Frame } from "@/components/ui/frame";
import { businessRules, petTypeLabels } from "@/config/site";
import { cn } from "@/lib/cn";
import { hasDatabase } from "@/lib/env";
import { priceForOrder } from "@/lib/currency";
import { estimateDelivery, formatEstimate } from "@/lib/estimate";
import { formatMoney } from "@/lib/money";
import { freeRevisionsRemaining, PIPELINE, STATUS_LABELS } from "@/lib/order-status";
import { customerPreviewUrl, findOrderByToken } from "@/server/orders/customer";
import { productLabel } from "@/server/orders/notify";
import { PreviewDecision, ReviewForm } from "./forms";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const STATUS_COPY: Record<string, string> = {
  PENDING_PAYMENT: "We're waiting for payment confirmation. This usually takes a few seconds; refresh the page if it doesn't update.",
  PAID: "Payment received. Your artist will start on the portrait shortly.",
  IN_CREATION: "Your portrait is being created. We'll email you as soon as the preview is ready.",
  PREVIEW_SENT: "Your preview is ready! Take a look and let us know what you think.",
  REVISION: "We're working on your requested changes. A new preview is on its way.",
  APPROVED: "Approved. We're preparing the high-resolution print file.",
  PRINTING: "Your portrait is being printed and framed.",
  SHIPPED: "Your portrait is on its way!",
  DELIVERED: "Delivered. We hope it looks wonderful on your wall.",
  CANCELLED: "This order was cancelled.",
  REFUNDED: "This order was refunded.",
};

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[token]">) {
  const { token } = await params;
  const justPaid = (await searchParams).paid === "1";
  if (!hasDatabase()) notFound(); // showcase mode: no orders exist yet
  const order = await findOrderByToken(token);
  if (!order) notFound();

  const previewUrl = await customerPreviewUrl(order);
  const currentIndex = PIPELINE.indexOf(order.status === "REVISION" ? "PREVIEW_SENT" : order.status);
  const estimate =
    order.status === "APPROVED" || order.status === "PRINTING"
      ? formatEstimate(estimateDelivery(order.product.productionDays, order.shipCountryCode, order.approvedAt ?? new Date(), false))
      : order.paidAt
        ? formatEstimate(estimateDelivery(order.product.productionDays, order.shipCountryCode, order.paidAt))
        : null;
  const shipment = order.shipments[0];
  const pendingPaidRevision = order.revisions.find((r) => r.status === "AWAITING_PAYMENT");

  return (
    <Container width="wide" className="grid gap-12 pt-32 pb-24 sm:pt-40 lg:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <p className="text-xs uppercase tracking-eyebrow text-gold-400">Order {order.orderNumber}</p>
          <h1 className="text-display-lg">{order.petName}&apos;s portrait</h1>
          {justPaid && order.status !== "PENDING_PAYMENT" && (
            <p className="rounded-card border border-success/40 bg-success/10 p-4 text-sm">
              Thank you! Your order is confirmed and we&apos;ve emailed you a receipt with this private link.
            </p>
          )}
          <p className="text-lg text-cream-200">{STATUS_COPY[order.status]}</p>
        </div>

        {/* Timeline */}
        {currentIndex >= 0 && (
          <ol className="grid grid-cols-7 gap-1" aria-label="Order progress">
            {PIPELINE.map((s, i) => (
              <li key={s} className="flex flex-col gap-2" aria-current={i === currentIndex ? "step" : undefined}>
                <span className={cn("h-1 rounded-pill", i <= currentIndex ? "bg-gold-400" : "bg-ink-600")} />
                <span className={cn("hidden text-[11px] leading-tight sm:block", i === currentIndex ? "text-gold-300" : i < currentIndex ? "text-cream-300" : "text-cream-400/60")}>
                  {STATUS_LABELS[s]}
                </span>
              </li>
            ))}
          </ol>
        )}

        {/* Preview */}
        {previewUrl && (
          <section className="flex flex-col gap-6" aria-labelledby="preview-heading">
            <h2 id="preview-heading" className="text-display-sm">
              {order.status === "PREVIEW_SENT" || order.status === "REVISION" ? "Your preview" : "Your artwork"}
            </h2>
            <Frame tone={order.product.type === "CANVAS" ? "none" : ((order.product.frameColor as "black" | "white" | "natural") ?? "black")} className="max-w-md">
              {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL, must not be cached by the optimizer */}
              <img src={previewUrl} alt={`Preview of ${order.petName}'s portrait`} className="block w-full" />
            </Frame>
            {order.status === "PREVIEW_SENT" && !pendingPaidRevision && (
              <PreviewDecision
                token={token}
                freeRevisionsLeft={freeRevisionsRemaining(order.revisionCount)}
                revisionFee={formatMoney(priceForOrder(businessRules.paidRevisionFeeCents, order), order.currency)}
              />
            )}
            {order.status === "PREVIEW_SENT" && pendingPaidRevision && (
              <div className="flex flex-col gap-3">
                <p className="text-cream-300">Your paid revision request is waiting for payment.</p>
                <PreviewDecision token={token} freeRevisionsLeft={0} revisionFee={formatMoney(priceForOrder(businessRules.paidRevisionFeeCents, order), order.currency)} />
              </div>
            )}
          </section>
        )}

        {/* Tracking */}
        {shipment && (
          <section className="flex flex-col gap-3 rounded-card border-hairline bg-ink-900/50 p-6" aria-labelledby="tracking-heading">
            <h2 id="tracking-heading" className="text-display-sm">Tracking</h2>
            {shipment.carrier && <p className="text-cream-200">Carrier: {shipment.carrier}</p>}
            {shipment.trackingNumber && <p className="text-cream-200">Tracking number: {shipment.trackingNumber}</p>}
            {shipment.trackingUrl && (
              <a href={shipment.trackingUrl} target="_blank" rel="noopener noreferrer" className="text-gold-300 underline underline-offset-4">
                Track your parcel →
              </a>
            )}
          </section>
        )}

        {/* Review */}
        {(order.status === "SHIPPED" || order.status === "DELIVERED") && (
          <section className="flex flex-col gap-5" aria-labelledby="review-heading">
            <h2 id="review-heading" className="text-display-sm">Share your thoughts</h2>
            {order.review ? (
              <p className="text-cream-300">Thank you for your review!</p>
            ) : (
              <ReviewForm token={token} petName={order.petName} />
            )}
          </section>
        )}
      </div>

      <aside className="flex flex-col gap-6 self-start rounded-card border-hairline bg-ink-900/50 p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl">Order summary</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
          <dt className="text-cream-400">Pet</dt>
          <dd className="text-right">{order.petName} · {petTypeLabels[order.petType]}</dd>
          <dt className="text-cream-400">Style</dt>
          <dd className="text-right">{order.style.name}</dd>
          <dt className="text-cream-400">Print</dt>
          <dd className="text-right">{productLabel(order.product)}</dd>
          <dt className="text-cream-400">Ship to</dt>
          <dd className="text-right">{order.shipName}, {order.shipCity}, {order.shipCountryCode}</dd>
          <dt className="text-cream-400">Total</dt>
          <dd className="text-right font-display text-xl text-gold-300">{formatMoney(order.totalCents, order.currency)}</dd>
          {estimate && order.status !== "SHIPPED" && order.status !== "DELIVERED" && (
            <>
              <dt className="text-cream-400">Estimated delivery</dt>
              <dd className="text-right">{estimate}</dd>
            </>
          )}
          <dt className="text-cream-400">Revisions</dt>
          <dd className="text-right">{freeRevisionsRemaining(order.revisionCount)} of {businessRules.freeRevisions} free left</dd>
        </dl>
        <p className="text-xs text-cream-400">
          Keep this page private: anyone with the link can view your order. Questions?{" "}
          <Link href="/contact" className="text-gold-300 underline underline-offset-4">Contact us</Link> with your order number.
        </p>
      </aside>
    </Container>
  );
}
