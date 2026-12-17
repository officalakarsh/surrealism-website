/**
 * Everything a customer can see and do through their magic link.
 * The token is the only credential, so every function starts by resolving it.
 */
import "server-only";
import { businessRules } from "@/config/site";
import { db } from "@/lib/db";
import { priceForOrder } from "@/lib/currency";
import { assertTransition, isPreApproval, nextRevisionIsFree } from "@/lib/order-status";
import { startCheckout } from "@/server/payments";
import { sha256 } from "@/server/security";
import { getSignedReadUrl } from "@/server/storage";
import { notifyApproved, notifyRevisionRequested } from "./notify";

export class CustomerActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CustomerActionError";
  }
}

function validTokenShape(token: string) {
  return /^[A-Za-z0-9_-]{32,64}$/.test(token);
}

export async function findOrderByToken(token: string) {
  if (!validTokenShape(token)) return null;
  return db.order.findUnique({
    where: { accessTokenHash: sha256(token) },
    include: {
      style: { select: { name: true, slug: true } },
      product: true,
      shipments: { orderBy: { createdAt: "desc" } },
      revisions: { orderBy: { number: "asc" } },
      review: true,
      artworks: { where: { kind: "DRAFT" }, orderBy: { version: "desc" }, take: 1 },
    },
  });
}

export type CustomerOrder = NonNullable<Awaited<ReturnType<typeof findOrderByToken>>>;

/**
 * Signed URL of the image the customer may see: the watermarked preview
 * before approval, the clean draft after approval. Never the print file.
 */
export async function customerPreviewUrl(order: CustomerOrder): Promise<string | null> {
  const draft = order.artworks[0];
  if (!draft || order.status === "PAID" || order.status === "IN_CREATION" || order.status === "PENDING_PAYMENT") {
    return null;
  }
  // While a revision is being made, still show the last preview.
  const key = isPreApproval(order.status) ? draft.previewKey : draft.storageKey;
  return key ? getSignedReadUrl(key, 60 * 60) : null;
}

async function requireOrder(token: string) {
  const order = await findOrderByToken(token);
  if (!order) throw new CustomerActionError("This order link is invalid.");
  return order;
}

export async function approveArtwork(token: string) {
  const order = await requireOrder(token);
  assertTransition(order.status, "APPROVED");
  const updated = await db.order.updateMany({
    where: { id: order.id, status: "PREVIEW_SENT" },
    data: { status: "APPROVED", approvedAt: new Date() },
  });
  if (updated.count === 0) throw new CustomerActionError("This preview has already been answered.");
  await notifyApproved(order.id);
}

/**
 * Request changes. Free revisions apply immediately; after those, the
 * customer pays the revision fee first.
 * @returns a checkout URL when payment is required
 */
export async function requestRevision(token: string, notes: string): Promise<{ checkoutUrl?: string }> {
  const order = await requireOrder(token);
  if (order.status !== "PREVIEW_SENT") {
    throw new CustomerActionError("Revisions can be requested while a preview is waiting for your approval.");
  }
  const clean = notes.trim().slice(0, 2000);
  if (clean.length < 5) throw new CustomerActionError("Please describe what you'd like us to change.");
  const number = order.revisionCount + 1;

  if (nextRevisionIsFree(order.revisionCount)) {
    assertTransition(order.status, "REVISION");
    await db.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: "PREVIEW_SENT" },
        data: { status: "REVISION", revisionCount: { increment: 1 } },
      });
      if (updated.count === 0) throw new CustomerActionError("This preview has already been answered.");
      await tx.revision.create({ data: { orderId: order.id, number, customerNotes: clean, status: "REQUESTED" } });
    });
    await notifyRevisionRequested(order.id, number, clean, false);
    return {};
  }

  // Paid revision: reuse an unpaid request if the customer comes back to pay.
  const pending = order.revisions.find((r) => r.status === "AWAITING_PAYMENT");
  const payment = await db.$transaction(async (tx) => {
    if (pending) {
      await tx.revision.update({ where: { id: pending.id }, data: { customerNotes: clean } });
      const existing = pending.paymentId ? await tx.payment.findUnique({ where: { id: pending.paymentId } }) : null;
      if (existing?.status === "PENDING") return existing;
    }
    const p = await tx.payment.create({
      data: {
        orderId: order.id,
        purpose: "REVISION_FEE",
        amountCents: priceForOrder(businessRules.paidRevisionFeeCents, order),
        currency: order.currency,
      },
    });
    if (pending) {
      await tx.revision.update({ where: { id: pending.id }, data: { paymentId: p.id } });
    } else {
      await tx.revision.create({
        data: { orderId: order.id, number, customerNotes: clean, status: "AWAITING_PAYMENT", isPaid: true, paymentId: p.id },
      });
    }
    return p;
  });
  return { checkoutUrl: await startCheckout(payment.id) };
}

export async function submitReview(token: string, input: { rating: number; body: string; displayName: string }) {
  const order = await requireOrder(token);
  if (order.status !== "SHIPPED" && order.status !== "DELIVERED") {
    throw new CustomerActionError("You can leave a review once your portrait has shipped.");
  }
  if (order.review) throw new CustomerActionError("You've already left a review. Thank you!");
  const rating = Math.round(input.rating);
  if (rating < 1 || rating > 5) throw new CustomerActionError("Choose a rating from 1 to 5.");
  const body = input.body.trim().slice(0, 1500);
  const displayName = input.displayName.trim().slice(0, 60);
  if (body.length < 10) throw new CustomerActionError("Please write a few more words.");
  if (!displayName) throw new CustomerActionError("Please add the name to show with your review.");
  await db.review.create({
    data: { orderId: order.id, customerId: order.customerId, rating, body, displayName, published: false },
  });
}
