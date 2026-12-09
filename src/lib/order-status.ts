/**
 * Order status state machine. This is the single source of truth for which
 * status changes are allowed. Admin actions and webhooks must go through
 * `assertTransition` before writing a new status.
 */
import { businessRules } from "@/config/site";
import type { OrderStatus } from "@/generated/prisma/enums";

const TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING_PAYMENT: ["PAID", "CANCELLED"],
  PAID: ["IN_CREATION", "CANCELLED", "REFUNDED"],
  IN_CREATION: ["PREVIEW_SENT", "CANCELLED", "REFUNDED"],
  PREVIEW_SENT: ["REVISION", "APPROVED", "CANCELLED", "REFUNDED"],
  REVISION: ["PREVIEW_SENT", "CANCELLED", "REFUNDED"],
  APPROVED: ["PRINTING", "REFUNDED"],
  PRINTING: ["SHIPPED", "REFUNDED"],
  // A damaged delivery is handled as a reprint shipment; the status stays put.
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

/** Statuses shown, in order, on the customer tracking timeline. */
export const PIPELINE: readonly OrderStatus[] = [
  "PAID",
  "IN_CREATION",
  "PREVIEW_SENT",
  "APPROVED",
  "PRINTING",
  "SHIPPED",
  "DELIVERED",
];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Order received",
  IN_CREATION: "Artwork in creation",
  PREVIEW_SENT: "Preview ready",
  REVISION: "Revision in progress",
  APPROVED: "Approved",
  PRINTING: "Printing and framing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export class InvalidTransitionError extends Error {
  constructor(
    readonly from: OrderStatus,
    readonly to: OrderStatus,
  ) {
    super(`Order cannot move from ${from} to ${to}`);
    this.name = "InvalidTransitionError";
  }
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) throw new InvalidTransitionError(from, to);
}

/** Whether the customer can still see only watermarked previews. */
export function isPreApproval(status: OrderStatus): boolean {
  return ["PENDING_PAYMENT", "PAID", "IN_CREATION", "PREVIEW_SENT", "REVISION"].includes(status);
}

/**
 * Revision pricing: the first `freeRevisions` are free.
 * @param revisionsSoFar revisions already requested on this order
 */
export function nextRevisionIsFree(
  revisionsSoFar: number,
  freeRevisions: number = businessRules.freeRevisions,
): boolean {
  return revisionsSoFar < freeRevisions;
}

export function freeRevisionsRemaining(
  revisionsSoFar: number,
  freeRevisions: number = businessRules.freeRevisions,
): number {
  return Math.max(0, freeRevisions - revisionsSoFar);
}
