import { describe, expect, it } from "vitest";
import { formatMoney } from "./money";

describe("formatMoney", () => {
  it("drops decimals for whole amounts", () => {
    expect(formatMoney(12900)).toBe("$129");
  });

  it("keeps cents when present", () => {
    expect(formatMoney(12950)).toBe("$129.50");
  });

  it("supports other currencies", () => {
    expect(formatMoney(5000, "EUR", "en-US")).toBe("€50");
  });

  it("rejects non-integer minor units", () => {
    expect(() => formatMoney(12.5)).toThrow(TypeError);
  });
});
