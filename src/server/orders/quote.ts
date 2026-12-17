/**
 * Server-side pricing for checkout. The client never sends prices.
 *
 * Price = printer cost + creative fee. The printer cost comes from a live
 * provider quote when available, otherwise the stored product cost. Shipping
 * is passed through at the printer's cost, with a configured fallback.
 */
import "server-only";
import { businessRules } from "@/config/site";
import type { Coupon, Product } from "@/generated/prisma/client";
import { couponProblem, normalizeCouponCode } from "@/lib/coupons";
import { db } from "@/lib/db";
import { estimateDelivery, type DeliveryEstimate } from "@/lib/estimate";
import { calculatePrice, itemPrice, type PriceBreakdown } from "@/lib/pricing";
import { getFulfillmentProvider } from "@/server/fulfillment";

export interface OrderQuote {
  breakdown: PriceBreakdown;
  productCostCents: number;
  creativeFeeCents: number;
  shippingCostCents: number;
  currency: string;
  /** True when costs came from the printer's live quote. */
  live: boolean;
  coupon: Coupon | null;
  couponError: string | null;
  estimate: DeliveryEstimate;
}

async function printerCosts(product: Product, countryCode: string) {
  const fallback = {
    itemCostCents: product.costCents,
    shippingCostCents:
      countryCode === businessRules.homeCountry
        ? businessRules.fallbackShippingCents.domestic
        : businessRules.fallbackShippingCents.international,
    live: false,
  };
  try {
    const q = await getFulfillmentProvider().quote({
      sku: product.providerSku,
      attributes: (product.providerAttributes as Record<string, string> | null) ?? null,
      countryCode,
      currency: product.currency,
    });
    return { itemCostCents: q.itemCostCents, shippingCostCents: q.shippingCostCents, live: true };
  } catch (err) {
    // Expected in development (mock provider) and with placeholder SKUs.
    if (process.env.NODE_ENV === "production") console.warn("[quote] live quote failed, using stored cost", err);
    return fallback;
  }
}

export async function quoteOrder(input: {
  productId: string;
  countryCode: string;
  couponCode?: string | null;
}): Promise<OrderQuote | null> {
  const product = await db.product.findFirst({ where: { id: input.productId, active: true } });
  if (!product) return null;

  const costs = await printerCosts(product, input.countryCode);
  const itemPriceCents = itemPrice(costs.itemCostCents, product.creativeFeeCents);

  let coupon: Coupon | null = null;
  let couponError: string | null = null;
  if (input.couponCode?.trim()) {
    const found = await db.coupon.findUnique({ where: { code: normalizeCouponCode(input.couponCode) } });
    couponError = couponProblem(found, itemPriceCents, product.currency);
    coupon = couponError ? null : found;
  }

  const breakdown = calculatePrice({
    productCostCents: costs.itemCostCents,
    creativeFeeCents: product.creativeFeeCents,
    shippingPriceCents: costs.shippingCostCents,
    coupon: coupon ? { type: coupon.type, value: coupon.value } : null,
  });

  return {
    breakdown,
    productCostCents: costs.itemCostCents,
    creativeFeeCents: product.creativeFeeCents,
    shippingCostCents: costs.shippingCostCents,
    currency: product.currency,
    live: costs.live,
    coupon,
    couponError,
    estimate: estimateDelivery(product.productionDays, input.countryCode),
  };
}
