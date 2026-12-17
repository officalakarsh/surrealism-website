/**
 * Payments.
 *
 * Every charge starts as a PENDING Payment row (an order, or a paid revision).
 * startCheckout() sends the customer to Stripe Checkout; the Stripe webhook
 * (or the dev checkout page when Stripe has no keys) calls finalizePayment(),
 * which is idempotent and applies the payment's effect exactly once.
 */
import "server-only";
import Stripe from "stripe";
import { productTypeLabels } from "@/config/site";
import { db } from "@/lib/db";
import { serverEnv } from "@/lib/env";
import { estimateDelivery } from "@/lib/estimate";
import { decrypt, sign, verifySignature } from "@/server/security";
import { siteUrl } from "@/server/orders/links";
import { notifyOrderPaid, notifyRevisionRequested } from "@/server/orders/notify";

let stripeClient: Stripe | undefined;

/** Stripe client, or null when Stripe isn't configured. */
export function getStripe(): Stripe | null {
  const key = serverEnv().STRIPE_SECRET_KEY;
  if (!key) return null;
  stripeClient ??= new Stripe(key, { appInfo: { name: "surreal-pet-art" } });
  return stripeClient;
}

/** Dev checkout links are signed so they can't be used to "pay" arbitrary payments. */
export function devCheckoutSignature(paymentId: string) {
  return sign(`dev-checkout:${paymentId}`);
}
export function verifyDevCheckout(paymentId: string, sig: string) {
  return verifySignature(`dev-checkout:${paymentId}`, sig);
}

/** Returns the URL to send the customer to for payment. */
export async function startCheckout(paymentId: string): Promise<string> {
  const payment = await db.payment.findUniqueOrThrow({
    where: { id: paymentId },
    include: { order: { include: { customer: true, product: true, style: true } } },
  });
  const order = payment.order;
  const token = decrypt(order.accessTokenEnc);
  const orderUrl = `${siteUrl()}/orders/${token}`;

  // Nothing to charge (e.g. a 100% coupon on an order with free shipping).
  if (payment.amountCents === 0) {
    await finalizePayment(payment.id, {});
    return `${orderUrl}?paid=1`;
  }

  const stripe = getStripe();
  if (!stripe) {
    if (serverEnv().NODE_ENV === "production") {
      throw new Error("Stripe is not configured. Set STRIPE_SECRET_KEY in .env.");
    }
    return `${siteUrl()}/checkout/dev/${payment.id}?sig=${devCheckoutSignature(payment.id)}`;
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  if (payment.purpose === "ORDER") {
    const artworkCents = order.productCostCents + order.creativeFeeCents - order.discountCents;
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: payment.currency.toLowerCase(),
        unit_amount: artworkCents,
        product_data: {
          name: `Surreal portrait of ${order.petName}`,
          description: `${order.style.name} style · ${productTypeLabels[order.product.type]}, ${order.product.sizeLabel}${order.product.frameColor ? `, ${order.product.frameColor} frame` : ""}`,
        },
      },
    });
    if (order.shippingPriceCents > 0) {
      lineItems.push({
        quantity: 1,
        price_data: {
          currency: payment.currency.toLowerCase(),
          unit_amount: order.shippingPriceCents,
          product_data: { name: "Shipping" },
        },
      });
    }
  } else {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: payment.currency.toLowerCase(),
        unit_amount: payment.amountCents,
        product_data: { name: `Additional revision for ${order.petName} (order ${order.orderNumber})` },
      },
    });
  }

  const metadata = { paymentId: payment.id, orderId: order.id, purpose: payment.purpose };
  // No payment_method_types on purpose: Checkout then offers every method
  // enabled in the Stripe Dashboard (Settings -> Payment methods), including
  // Apple Pay and Google Pay, which Stripe shows automatically on supported
  // devices. Stripe hosts the page, so no Apple Pay domain verification is needed.
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    customer_email: order.customer.email,
    client_reference_id: order.orderNumber,
    metadata,
    payment_intent_data: { metadata },
    success_url: `${orderUrl}?paid=1`,
    cancel_url: payment.purpose === "ORDER" ? `${siteUrl()}/order?cancelled=1` : orderUrl,
  });

  await db.$transaction([
    db.payment.update({ where: { id: payment.id }, data: { stripeCheckoutSessionId: session.id } }),
    ...(payment.purpose === "ORDER"
      ? [db.order.update({ where: { id: order.id }, data: { stripeCheckoutSessionId: session.id } })]
      : []),
  ]);
  if (!session.url) throw new Error("Stripe did not return a checkout URL");
  return session.url;
}

/**
 * Mark a payment as succeeded and apply its effect. Safe to call repeatedly
 * (webhook retries): only the first call changes anything or sends email.
 */
export async function finalizePayment(
  paymentId: string,
  stripe: { checkoutSessionId?: string; paymentIntentId?: string | null; amountCents?: number | null },
): Promise<"applied" | "already" | "not_found"> {
  const outcome = await db.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: { revision: true, order: { include: { product: true } } } });
    if (!payment) return { kind: "not_found" as const };
    const claimed = await tx.payment.updateMany({
      where: { id: paymentId, status: "PENDING" },
      data: {
        status: "SUCCEEDED",
        stripeCheckoutSessionId: stripe.checkoutSessionId ?? payment.stripeCheckoutSessionId,
        stripePaymentIntentId: stripe.paymentIntentId ?? undefined,
      },
    });
    if (claimed.count === 0) return { kind: "already" as const };

    if (stripe.amountCents != null && stripe.amountCents !== payment.amountCents) {
      console.error(`[payments] amount mismatch on ${paymentId}: expected ${payment.amountCents}, got ${stripe.amountCents}`);
    }

    if (payment.purpose === "ORDER") {
      const now = new Date();
      const o = payment.order;
      const estimate = estimateDelivery(o.product.productionDays, o.shipCountryCode, now);
      const updated = await tx.order.updateMany({
        where: { id: o.id, status: "PENDING_PAYMENT" },
        data: { status: "PAID", paidAt: now, estimatedDeliveryAt: estimate.latest },
      });
      if (updated.count === 1 && o.couponId) {
        await tx.coupon.update({ where: { id: o.couponId }, data: { redemptionCount: { increment: 1 } } });
      }
      return { kind: "order" as const, orderId: o.id };
    }

    if (payment.purpose === "REVISION_FEE" && payment.revision) {
      const r = payment.revision;
      await tx.revision.update({ where: { id: r.id }, data: { status: "REQUESTED" } });
      await tx.order.updateMany({
        where: { id: payment.orderId, status: "PREVIEW_SENT" },
        data: { status: "REVISION", revisionCount: { increment: 1 } },
      });
      return { kind: "revision" as const, orderId: payment.orderId, number: r.number, notes: r.customerNotes };
    }
    return { kind: "other" as const };
  });

  if (outcome.kind === "not_found") return "not_found";
  if (outcome.kind === "already") return "already";
  if (outcome.kind === "order") await notifyOrderPaid(outcome.orderId);
  if (outcome.kind === "revision") await notifyRevisionRequested(outcome.orderId, outcome.number, outcome.notes, true);
  return "applied";
}

/** Record a (partial) refund reported by Stripe. */
export async function recordRefund(paymentIntentId: string, refundedCents: number) {
  const payment = await db.payment.findUnique({ where: { stripePaymentIntentId: paymentIntentId } });
  if (!payment) return;
  const full = refundedCents >= payment.amountCents;
  await db.payment.update({
    where: { id: payment.id },
    data: { refundedCents, status: full ? "REFUNDED" : "PARTIALLY_REFUNDED" },
  });
  if (full && payment.purpose === "ORDER") {
    // Only orders that haven't shipped can move to REFUNDED (see order-status.ts).
    await db.order.updateMany({
      where: { id: payment.orderId, status: { in: ["PAID", "IN_CREATION", "PREVIEW_SENT", "REVISION", "APPROVED", "PRINTING"] } },
      data: { status: "REFUNDED", cancelledAt: new Date() },
    });
  }
}
