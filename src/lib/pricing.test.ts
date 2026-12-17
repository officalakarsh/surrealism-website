import { describe, expect, it } from "vitest";
import { calculatePrice, couponDiscount, itemPrice, orderMarginCents } from "./pricing";

describe("itemPrice", () => {
  it("is printer cost plus creative fee", () => {
    expect(itemPrice(5500, 9400)).toBe(14900);
  });

  it("rejects non-integer or negative amounts", () => {
    expect(() => itemPrice(55.5, 100)).toThrow(RangeError);
    expect(() => itemPrice(-1, 100)).toThrow(RangeError);
  });
});

describe("couponDiscount", () => {
  it("returns 0 without a coupon", () => {
    expect(couponDiscount(10000, null)).toBe(0);
  });

  it("applies and rounds percentage coupons", () => {
    expect(couponDiscount(14900, { type: "PERCENT", value: 15 })).toBe(2235);
    expect(couponDiscount(999, { type: "PERCENT", value: 10 })).toBe(100);
  });

  it("caps fixed coupons at the item price", () => {
    expect(couponDiscount(5000, { type: "FIXED_AMOUNT", value: 8000 })).toBe(5000);
  });

  it("rejects percentages over 100", () => {
    expect(() => couponDiscount(5000, { type: "PERCENT", value: 120 })).toThrow(RangeError);
  });
});

describe("calculatePrice", () => {
  it("discounts the item only, then adds shipping and tax", () => {
    expect(
      calculatePrice({
        productCostCents: 5500,
        creativeFeeCents: 9400,
        shippingPriceCents: 1200,
        taxCents: 800,
        coupon: { type: "FIXED_AMOUNT", value: 2000 },
      }),
    ).toEqual({
      itemPriceCents: 14900,
      discountCents: 2000,
      shippingPriceCents: 1200,
      taxCents: 800,
      totalCents: 14900,
    });
  });
});

describe("orderMarginCents", () => {
  it("subtracts printer cost, shipping cost and tax from the total", () => {
    expect(
      orderMarginCents({
        totalCents: 16100,
        taxCents: 800,
        productCostCents: 5500,
        shippingCostCents: 1100,
      }),
    ).toBe(8700);
  });

  it("converts a foreign-currency total back with the order's rate", () => {
    // ₹10,200 paid at 85 INR/USD = $120; minus $55 + $11 costs = $54.
    expect(
      orderMarginCents({
        totalCents: 1020000,
        taxCents: 0,
        productCostCents: 5500,
        shippingCostCents: 1100,
        exchangeRate: 85,
      }),
    ).toBe(5400);
  });
});
