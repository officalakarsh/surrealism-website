"use server";

import { formatEstimate } from "@/lib/estimate";
import type { OrderInput } from "@/lib/order-schema";
import { createOrderAndCheckout, OrderInputError } from "@/server/orders/create";
import { quoteOrder } from "@/server/orders/quote";
import { UploadError } from "@/server/uploads";

export interface QuoteResult {
  ok: true;
  itemPriceCents: number;
  discountCents: number;
  shippingPriceCents: number;
  totalCents: number;
  currency: string;
  live: boolean;
  couponError: string | null;
  estimate: string;
}

/** Live price for the summary. Server-calculated; the client only displays it. */
export async function getQuoteAction(input: {
  productId: string;
  countryCode: string;
  couponCode?: string;
}): Promise<QuoteResult | { ok: false; error: string }> {
  try {
    const q = await quoteOrder(input);
    if (!q) return { ok: false, error: "That product is no longer available." };
    return {
      ok: true,
      itemPriceCents: q.breakdown.itemPriceCents,
      discountCents: q.breakdown.discountCents,
      shippingPriceCents: q.breakdown.shippingPriceCents,
      totalCents: q.breakdown.totalCents,
      currency: q.currency,
      live: q.live,
      couponError: q.couponError,
      estimate: formatEstimate(q.estimate),
    };
  } catch (err) {
    console.error("[order] quote failed", err);
    return { ok: false, error: "We couldn't calculate shipping right now. Please try again." };
  }
}

export async function placeOrderAction(
  input: OrderInput,
): Promise<{ ok: true; checkoutUrl: string } | { ok: false; error: string; field?: string }> {
  try {
    const { checkoutUrl } = await createOrderAndCheckout(input);
    return { ok: true, checkoutUrl };
  } catch (err) {
    if (err instanceof OrderInputError) return { ok: false, error: err.message, field: err.field };
    if (err instanceof UploadError) return { ok: false, error: err.message, field: "photos" };
    console.error("[order] place order failed", err);
    return { ok: false, error: "Something went wrong creating your order. You have not been charged. Please try again." };
  }
}
