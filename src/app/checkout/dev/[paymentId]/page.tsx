/**
 * DEVELOPMENT ONLY: stands in for Stripe Checkout when STRIPE_SECRET_KEY is
 * not set. Disabled in production and whenever Stripe is configured.
 */
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { db } from "@/lib/db";
import { serverEnv } from "@/lib/env";
import { formatMoney } from "@/lib/money";
import { finalizePayment, getStripe, verifyDevCheckout } from "@/server/payments";
import { decrypt } from "@/server/security";

export const metadata: Metadata = { title: "Test checkout", robots: { index: false } };

async function simulatePayment(formData: FormData) {
  "use server";
  const paymentId = String(formData.get("paymentId"));
  const sig = String(formData.get("sig"));
  if (serverEnv().NODE_ENV === "production" || getStripe() || !verifyDevCheckout(paymentId, sig)) notFound();
  await finalizePayment(paymentId, {});
  const payment = await db.payment.findUniqueOrThrow({ where: { id: paymentId }, include: { order: true } });
  redirect(`/orders/${decrypt(payment.order.accessTokenEnc)}?paid=1`);
}

async function DevCheckout({ params, searchParams }: PageProps<"/checkout/dev/[paymentId]">) {
  const { paymentId } = await params;
  const sig = String((await searchParams).sig ?? "");
  if (serverEnv().NODE_ENV === "production" || getStripe() || !verifyDevCheckout(paymentId, sig)) notFound();
  const payment = await db.payment.findUnique({ where: { id: paymentId }, include: { order: true } });
  if (!payment) notFound();

  return (
    <Container width="narrow" className="flex flex-col gap-6 py-32">
      <p className="rounded-card border border-warning/40 bg-warning/10 p-4 text-sm">
        Development checkout: Stripe has no keys in .env, so no real payment is taken. Add
        STRIPE_SECRET_KEY to use real Stripe Checkout.
      </p>
      <h1 className="text-display-md">Test payment</h1>
      <p className="text-cream-300">
        Order {payment.order.orderNumber} ·{" "}
        {payment.purpose === "ORDER" ? "commission" : "additional revision"} ·{" "}
        <strong className="text-gold-300">{formatMoney(payment.amountCents, payment.currency)}</strong>
      </p>
      {payment.status === "PENDING" ? (
        <form action={simulatePayment}>
          <input type="hidden" name="paymentId" value={payment.id} />
          <input type="hidden" name="sig" value={sig} />
          <Button type="submit" size="lg">Simulate successful payment</Button>
          <p className="mt-3 text-xs text-cream-400">
            With real Stripe keys, this page is Stripe Checkout: card, Apple Pay and Google Pay.
          </p>
        </form>
      ) : (
        <p>This payment is already {payment.status.toLowerCase()}.</p>
      )}
    </Container>
  );
}

export default function DevCheckoutPage(props: PageProps<"/checkout/dev/[paymentId]">) {
  return (
    <main id="main" className="flex-1">
      <Suspense fallback={<p className="py-32 text-center">Loading…</p>}>
        <DevCheckout {...props} />
      </Suspense>
    </main>
  );
}
