/**
 * Pricing rules.
 *
 *   item price = printer cost + creative fee
 *   total      = item price - discount + shipping price + tax
 *
 * The discount applies only to the item price, never to shipping. Tax is
 * passed in, for example from Stripe Tax, rather than computed here.
 */
export type CouponInput =
  { type: "PERCENT"; value: number } | { type: "FIXED_AMOUNT"; value: number };

export interface PriceInput {
  productCostCents: number;
  creativeFeeCents: number;
  shippingPriceCents?: number;
  taxCents?: number;
  coupon?: CouponInput | null;
}

export interface PriceBreakdown {
  itemPriceCents: number;
  discountCents: number;
  shippingPriceCents: number;
  taxCents: number;
  totalCents: number;
}

function assertNonNegativeInt(name: string, value: number) {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer (minor units), got ${value}`);
  }
}

/** Selling price of a product before discounts and shipping. */
export function itemPrice(productCostCents: number, creativeFeeCents: number): number {
  assertNonNegativeInt("productCostCents", productCostCents);
  assertNonNegativeInt("creativeFeeCents", creativeFeeCents);
  return productCostCents + creativeFeeCents;
}

/** Discount in minor units, never more than the item price. */
export function couponDiscount(itemPriceCents: number, coupon?: CouponInput | null): number {
  if (!coupon) return 0;
  assertNonNegativeInt("coupon.value", coupon.value);
  if (coupon.type === "PERCENT") {
    if (coupon.value > 100) throw new RangeError("Percent coupon value must be 0-100");
    return Math.round((itemPriceCents * coupon.value) / 100);
  }
  return Math.min(coupon.value, itemPriceCents);
}

export function calculatePrice(input: PriceInput): PriceBreakdown {
  const shippingPriceCents = input.shippingPriceCents ?? 0;
  const taxCents = input.taxCents ?? 0;
  assertNonNegativeInt("shippingPriceCents", shippingPriceCents);
  assertNonNegativeInt("taxCents", taxCents);

  const itemPriceCents = itemPrice(input.productCostCents, input.creativeFeeCents);
  const discountCents = couponDiscount(itemPriceCents, input.coupon);
  return {
    itemPriceCents,
    discountCents,
    shippingPriceCents,
    taxCents,
    totalCents: itemPriceCents - discountCents + shippingPriceCents + taxCents,
  };
}

/**
 * Profit on an order, in the cost currency: what the customer paid (converted
 * back with the order's exchange rate) minus printer cost, shipping cost and tax.
 */
export function orderMarginCents(order: {
  totalCents: number;
  productCostCents: number;
  shippingCostCents: number;
  taxCents: number;
  /** Units of the order's currency per unit of the cost currency (default 1). */
  exchangeRate?: number;
}): number {
  const rate = order.exchangeRate ?? 1;
  const paidInCostCurrency = Math.round((order.totalCents - order.taxCents) / rate);
  return paidInCostCurrency - order.productCostCents - order.shippingCostCents;
}
