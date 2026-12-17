import { describe, expect, it } from "vitest";
import { convertFromBase, currencyForCountry, isCurrency, localPrices, priceForOrder, ratesFrom } from "./currency";
import { formatMoney } from "./money";

describe("convertFromBase", () => {
  it("leaves USD untouched", () => {
    expect(convertFromBase(9900, "USD", 85, "price")).toBe(9900);
  });

  it("rounds prices up to a clean amount ending in 99", () => {
    expect(convertFromBase(9900, "INR", 85, "price")).toBe(849900); // 8,415 -> 8,499
    expect(convertFromBase(1500, "INR", 85, "price")).toBe(129900); // 1,275 -> 1,299
    expect(convertFromBase(10000, "INR", 84.99, "price")).toBe(849900); // exactly 8,499
    expect(convertFromBase(10000, "INR", 85, "price")).toBe(859900); // 8,500 -> 8,599
    expect(convertFromBase(1, "INR", 85, "price")).toBe(9900); // tiny -> ₹99
  });

  it("converts exact amounts to the nearest whole unit", () => {
    expect(convertFromBase(1200, "INR", 85, "exact")).toBe(102000); // shipping $12 -> ₹1,020
    expect(convertFromBase(1299, "INR", 85.5, "exact")).toBe(111100); // 1,110.645 -> 1,111
  });

  it("keeps zero at zero and rejects bad input", () => {
    expect(convertFromBase(0, "INR", 85, "price")).toBe(0);
    expect(() => convertFromBase(-1, "INR", 85, "exact")).toThrow(RangeError);
    expect(() => convertFromBase(10.5, "INR", 85, "exact")).toThrow(RangeError);
    expect(() => convertFromBase(100, "INR", 0, "exact")).toThrow(RangeError);
  });
});

describe("helpers", () => {
  it("picks INR for India only", () => {
    expect(currencyForCountry("IN")).toBe("INR");
    expect(currencyForCountry("in")).toBe("INR");
    expect(currencyForCountry("US")).toBe("USD");
    expect(currencyForCountry(null)).toBe("USD");
  });

  it("validates currency codes", () => {
    expect(isCurrency("INR")).toBe(true);
    expect(isCurrency("EUR")).toBe(false);
    expect(isCurrency(undefined)).toBe(false);
  });

  it("builds a price in every currency", () => {
    expect(localPrices(9900, ratesFrom(85))).toEqual({ USD: 9900, INR: 849900 });
    expect(() => ratesFrom(0)).toThrow(RangeError);
  });

  it("formats rupees with Indian grouping", () => {
    expect(formatMoney(849900, "INR")).toBe("₹8,499");
    expect(formatMoney(12345600, "INR")).toBe("₹1,23,456");
    expect(formatMoney(12900, "USD")).toBe("$129");
  });
});

describe("priceForOrder", () => {
  it("uses the order's stored rate", () => {
    expect(priceForOrder(1500, { currency: "USD", exchangeRate: 1 })).toBe(1500);
    expect(priceForOrder(1500, { currency: "INR", exchangeRate: 85 })).toBe(129900);
    expect(() => priceForOrder(1500, { currency: "EUR", exchangeRate: 1 })).toThrow(RangeError);
  });
});
