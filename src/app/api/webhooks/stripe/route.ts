/**
 * Stripe webhook. Configure in Stripe Dashboard -> Developers -> Webhooks with:
 *   checkout.session.completed, checkout.session.async_payment_succeeded,
 *   checkout.session.expired, charge.refunded
 * Locally: stripe listen --forward-to localhost:3000/api/webhooks/stripe
 */
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { serverEnv } from "@/lib/env";
import { finalizePayment, getStripe, recordRefund } from "@/server/payments";

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = serverEnv().STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return new Response("Stripe is not configured", { status: 503 });

  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  // Idempotency: each event is processed once even if Stripe retries.
  try {
    await db.webhookEvent.create({ data: { source: "STRIPE", eventId: event.id, type: event.type } });
  } catch {
    return Response.json({ received: true, duplicate: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        const paymentId = session.metadata?.paymentId;
        if (paymentId && session.payment_status === "paid") {
          await finalizePayment(paymentId, {
            checkoutSessionId: session.id,
            paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
            amountCents: session.amount_total,
          });
        }
        break;
      }
      case "checkout.session.expired": {
        const paymentId = event.data.object.metadata?.paymentId;
        if (paymentId) {
          await db.payment.updateMany({ where: { id: paymentId, status: "PENDING" }, data: { status: "FAILED" } });
        }
        break;
      }
      case "charge.refunded": {
        const charge = event.data.object;
        const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
        if (pi) await recordRefund(pi, charge.amount_refunded);
        break;
      }
      default:
        break;
    }
  } catch (err) {
    // Let Stripe retry: forget the event so the retry is processed.
    await db.webhookEvent.deleteMany({ where: { source: "STRIPE", eventId: event.id } });
    console.error("[stripe webhook] handler failed", event.type, err);
    return new Response("Handler error", { status: 500 });
  }
  return Response.json({ received: true });
}
