/**
 * Server-side pricing for checkout. The client never sends prices.
 *
 * Price = printer cost + creative fee. The printer cost comes from a live
 * provider quote when available, otherwise the stored product cost. Shipping
 * is passed through at the printer's cost, with a configured fallback.
 *
 * Everything is worked out in the product's (printer's) currency, then the
 * customer-facing amounts are converted into the shipping country's currency
 * (INR for India, otherwise USD) with the owner's exchange rate (see
 * src/lib/currency.ts). Costs stay unconverted.
 */
import "server-only";
import { businessRules } from "@/config/site";
import type { Coupon, Product } from "@/generated/prisma/client";
import { couponProblem, normalizeCouponCode } from "@/lib/coupons";
import { db } from "@/lib/db";
import { estimateDelivery, type DeliveryEstimate } from "@/lib/estimate";
import { BASE_CURRENCY, convertFromBase, currencyForCountry, type Currency } from "@/lib/currency";
import { couponDiscount, itemPrice, type CouponInput, type PriceBreakdown } from "@/lib/pricing";
import { getRates } from "@/server/currency";
import { getFulfillmentProvider } from "@/server/fulfillment";

export interface OrderQuote {
  breakdown: PriceBreakdown;
  productCostCents: number;
  creativeFeeCents: number;
  shippingCostCents: number;
  /** Currency of `breakdown` (what the customer pays in). */
  currency: Currency;
  /** Currency of the cost fields (the printer's). */
  costCurrency: string;
  /** Units of `currency` per unit of `costCurrency`. */
  exchangeRate: number;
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
  if (product.currency !== BASE_CURRENCY) {
    // Exchange rates are defined against the base currency only.
    throw new Error(`Product ${product.id} is priced in ${product.currency}; expected ${BASE_CURRENCY}`);
  }
  const currency = currencyForCountry(input.countryCode);
  const rate = getRates()[currency];

  const costs = await printerCosts(product, input.countryCode);
  const itemPriceCents = itemPrice(costs.itemCostCents, product.creativeFeeCents);

  let coupon: Coupon | null = null;
  let couponError: string | null = null;
  if (input.couponCode?.trim()) {
    const found = await db.coupon.findUnique({ where: { code: normalizeCouponCode(input.couponCode) } });
    couponError = couponProblem(found, itemPriceCents, product.currency);
    coupon = couponError ? null : found;
  }

  // Customer-facing amounts in the display currency.
  const localItem = convertFromBase(itemPriceCents, currency, rate, "price");
  const localShipping = convertFromBase(costs.shippingCostCents, currency, rate, "exact");
  const localCoupon: CouponInput | null = !coupon
    ? null
    : coupon.type === "PERCENT"
      ? { type: "PERCENT", value: coupon.value }
      : { type: "FIXED_AMOUNT", value: convertFromBase(coupon.value, currency, rate, "exact") };
  const discountCents = couponDiscount(localItem, localCoupon);
  const breakdown: PriceBreakdown = {
    itemPriceCents: localItem,
    discountCents,
    shippingPriceCents: localShipping,
    taxCents: 0,
    totalCents: localItem - discountCents + localShipping,
  };

  return {
    breakdown,
    productCostCents: costs.itemCostCents,
    creativeFeeCents: product.creativeFeeCents,
    shippingCostCents: costs.shippingCostCents,
    currency,
    costCurrency: product.currency,
    exchangeRate: rate,
    live: costs.live,
    coupon,
    couponError,
    estimate: estimateDelivery(product.productionDays, input.countryCode),
  };
}
