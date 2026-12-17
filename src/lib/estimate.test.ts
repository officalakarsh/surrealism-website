import { describe, expect, it } from "vitest";
import { estimateDelivery, formatEstimate, transitDays } from "./estimate";

const from = new Date("2026-03-01T00:00:00Z");

describe("estimateDelivery", () => {
  it("adds creation, production and domestic transit", () => {
    const e = estimateDelivery(3, "US", from);
    expect(e.minDays).toBe(2 + 3 + 3);
    expect(e.maxDays).toBe(4 + 3 + 2 + 7);
    expect(e.earliest.toISOString().slice(0, 10)).toBe("2026-03-09");
  });

  it("uses international transit outside the home country", () => {
    expect(transitDays("GB")).toEqual({ min: 7, max: 14 });
    expect(estimateDelivery(3, "GB", from).maxDays).toBe(4 + 3 + 2 + 14);
  });

  it("drops creation time after approval", () => {
    expect(estimateDelivery(3, "US", from, false).minDays).toBe(3 + 3);
  });

  it("formats a date range", () => {
    expect(formatEstimate(estimateDelivery(3, "US", from))).toBe("Mar 9 – Mar 17");
  });
});
