import { describe, expect, it } from "vitest";
import {
  assertTransition,
  canTransition,
  freeRevisionsRemaining,
  InvalidTransitionError,
  isPreApproval,
  nextRevisionIsFree,
  PIPELINE,
} from "./order-status";

describe("order status transitions", () => {
  it("allows the main pipeline in order", () => {
    for (let i = 0; i < PIPELINE.length - 1; i++) {
      // PREVIEW_SENT -> APPROVED is direct; every other step is linear.
      expect(canTransition(PIPELINE[i], PIPELINE[i + 1])).toBe(true);
    }
  });

  it("allows the revision loop", () => {
    expect(canTransition("PREVIEW_SENT", "REVISION")).toBe(true);
    expect(canTransition("REVISION", "PREVIEW_SENT")).toBe(true);
  });

  it("blocks skipping approval or printing before payment", () => {
    expect(canTransition("IN_CREATION", "PRINTING")).toBe(false);
    expect(canTransition("PENDING_PAYMENT", "IN_CREATION")).toBe(false);
    expect(canTransition("PREVIEW_SENT", "PRINTING")).toBe(false);
  });

  it("treats DELIVERED, CANCELLED and REFUNDED as terminal", () => {
    expect(canTransition("DELIVERED", "SHIPPED")).toBe(false);
    expect(canTransition("CANCELLED", "PAID")).toBe(false);
    expect(canTransition("REFUNDED", "PAID")).toBe(false);
  });

  it("throws a typed error on invalid transitions", () => {
    expect(() => assertTransition("SHIPPED", "PAID")).toThrow(InvalidTransitionError);
    expect(() => assertTransition("PAID", "IN_CREATION")).not.toThrow();
  });

  it("knows when previews must stay watermarked", () => {
    expect(isPreApproval("REVISION")).toBe(true);
    expect(isPreApproval("APPROVED")).toBe(false);
  });
});

describe("revision allowance", () => {
  it("gives 2 free revisions, then charges", () => {
    expect(nextRevisionIsFree(0)).toBe(true);
    expect(nextRevisionIsFree(1)).toBe(true);
    expect(nextRevisionIsFree(2)).toBe(false);
    expect(freeRevisionsRemaining(0)).toBe(2);
    expect(freeRevisionsRemaining(5)).toBe(0);
  });
});
