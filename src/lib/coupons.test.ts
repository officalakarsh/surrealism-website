import { describe, expect, it } from "vitest";
import { couponProblem, type CouponRecord } from "./coupons";

const base: CouponRecord = {
  code: "DREAM10",
  type: "PERCENT",
  value: 10,
  currency: "USD",
  active: true,
  minSubtotalCents: null,
  maxRedemptions: null,
  redemptionCount: 0,
  startsAt: null,
  expiresAt: null,
};
const now = new Date("2026-06-01T00:00:00Z");

describe("couponProblem", () => {
  it("accepts a valid coupon", () => {
    expect(couponProblem(base, 10000, "USD", now)).toBeNull();
  });
  it("rejects missing, inactive, expired and not-yet-started coupons", () => {
    expect(couponProblem(null, 10000, "USD", now)).toMatch(/isn't valid/);
    expect(couponProblem({ ...base, active: false }, 10000, "USD", now)).toMatch(/isn't valid/);
    expect(couponProblem({ ...base, expiresAt: new Date("2026-05-01") }, 10000, "USD", now)).toMatch(/expired/);
    expect(couponProblem({ ...base, startsAt: new Date("2026-07-01") }, 10000, "USD", now)).toMatch(/not active|isn't active/);
  });
  it("enforces redemption limits and minimum subtotal", () => {
    expect(couponProblem({ ...base, maxRedemptions: 5, redemptionCount: 5 }, 10000, "USD", now)).toMatch(/fully redeemed/);
    expect(couponProblem({ ...base, minSubtotalCents: 20000 }, 10000, "USD", now)).toMatch(/minimum/);
  });
  it("rejects fixed coupons in another currency", () => {
    expect(couponProblem({ ...base, type: "FIXED_AMOUNT", currency: "EUR" }, 10000, "USD", now)).toMatch(/currency/);
  });
});
