/** Coupon eligibility rules (pure, unit tested). */
export interface CouponRecord {
  code: string;
  type: "PERCENT" | "FIXED_AMOUNT";
  value: number;
  currency: string;
  active: boolean;
  minSubtotalCents: number | null;
  maxRedemptions: number | null;
  redemptionCount: number;
  startsAt: Date | null;
  expiresAt: Date | null;
}

/** Returns a customer-facing reason the coupon can't be used, or null if it can. */
export function couponProblem(
  coupon: CouponRecord | null,
  itemPriceCents: number,
  currency: string,
  now: Date = new Date(),
): string | null {
  if (!coupon || !coupon.active) return "That code isn't valid.";
  if (coupon.startsAt && coupon.startsAt > now) return "That code isn't active yet.";
  if (coupon.expiresAt && coupon.expiresAt <= now) return "That code has expired.";
  if (coupon.maxRedemptions !== null && coupon.redemptionCount >= coupon.maxRedemptions) {
    return "That code has been fully redeemed.";
  }
  if (coupon.type === "FIXED_AMOUNT" && coupon.currency !== currency) return "That code isn't valid for this currency.";
  if (coupon.minSubtotalCents !== null && itemPriceCents < coupon.minSubtotalCents) {
    return "Your order doesn't meet this code's minimum.";
  }
  return null;
}

export function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase();
}
