/**
 * Order emails. Every function loads what it needs and never throws: a failed
 * email is logged and must not break the order flow.
 */
import "server-only";
import { businessRules, frameColorLabels, productTypeLabels, siteConfig } from "@/config/site";
import { db } from "@/lib/db";
import { serverEnv } from "@/lib/env";
import { estimateDelivery, formatEstimate } from "@/lib/estimate";
import { formatMoney } from "@/lib/money";
import { freeRevisionsRemaining } from "@/lib/order-status";
import { sendEmail } from "@/server/email/send";
import {
  approvalConfirmationEmail,
  deliveredEmail,
  orderConfirmationEmail,
  orderLinkEmail,
  ownerNotificationEmail,
  previewReadyEmail,
  revisionPaymentEmail,
  shippedEmail,
} from "@/server/email/templates";
import { adminOrderUrl, customerOrderUrl } from "./links";

async function loadOrder(orderId: string) {
  return db.order.findUnique({
    where: { id: orderId },
    include: { customer: true, style: true, product: true },
  });
}
type LoadedOrder = NonNullable<Awaited<ReturnType<typeof loadOrder>>>;

export function productLabel(p: { type: "FRAMED_PRINT" | "CANVAS"; sizeLabel: string; frameColor: string | null }) {
  const frame = p.frameColor ? `, ${frameColorLabels[p.frameColor] ?? p.frameColor} frame` : "";
  return `${productTypeLabels[p.type]}, ${p.sizeLabel}${frame}`;
}

function estimateText(order: LoadedOrder) {
  if (order.estimatedDeliveryAt) {
    const e = estimateDelivery(order.product.productionDays, order.shipCountryCode, order.paidAt ?? order.createdAt);
    return formatEstimate(e);
  }
  return "We'll confirm after approval";
}

const ownerEmail = () => serverEnv().OWNER_NOTIFICATION_EMAIL ?? siteConfig.contactEmail;

async function safely(label: string, fn: () => Promise<unknown>) {
  try {
    await fn();
  } catch (err) {
    console.error(`[notify] ${label} failed`, err);
  }
}

export async function notifyOrderPaid(orderId: string) {
  await safely("order paid", async () => {
    const o = await loadOrder(orderId);
    if (!o) return;
    const total = formatMoney(o.totalCents, o.currency);
    await sendEmail({
      to: o.customer.email,
      ...orderConfirmationEmail({
        customerName: o.customer.name ?? o.shipName,
        orderNumber: o.orderNumber,
        petName: o.petName,
        styleName: o.style.name,
        productLabel: productLabel(o.product),
        total,
        estimate: estimateText(o),
        orderUrl: customerOrderUrl(o),
      }),
    });
    await sendEmail({
      to: ownerEmail(),
      ...ownerNotificationEmail({
        headline: "New paid order",
        orderNumber: o.orderNumber,
        details: [
          ["Pet", `${o.petName} (${o.petType.toLowerCase()})`],
          ["Style", o.style.name],
          ["Product", productLabel(o.product)],
          ["Total", total],
          ["Ship to", `${o.shipCity}, ${o.shipCountryCode}`],
        ],
        note: o.notes,
        adminUrl: adminOrderUrl(o.id),
      }),
    });
  });
}

export async function notifyPreviewReady(orderId: string, isRevision: boolean) {
  await safely("preview ready", async () => {
    const o = await loadOrder(orderId);
    if (!o) return;
    await sendEmail({
      to: o.customer.email,
      ...previewReadyEmail({
        petName: o.petName,
        orderNumber: o.orderNumber,
        orderUrl: customerOrderUrl(o),
        freeRevisionsLeft: freeRevisionsRemaining(o.revisionCount),
        isRevision,
      }),
    });
  });
}

export async function notifyRevisionRequested(orderId: string, revisionNumber: number, notes: string, paid: boolean) {
  await safely("revision requested", async () => {
    const o = await loadOrder(orderId);
    if (!o) return;
    await sendEmail({
      to: ownerEmail(),
      ...ownerNotificationEmail({
        headline: `Revision #${revisionNumber} requested${paid ? " (paid)" : ""}`,
        orderNumber: o.orderNumber,
        details: [
          ["Pet", o.petName],
          ["Free revisions left", String(freeRevisionsRemaining(o.revisionCount))],
        ],
        note: notes,
        adminUrl: adminOrderUrl(o.id),
      }),
    });
    if (paid) {
      await sendEmail({
        to: o.customer.email,
        ...revisionPaymentEmail({ petName: o.petName, orderNumber: o.orderNumber, orderUrl: customerOrderUrl(o) }),
      });
    }
  });
}

export async function notifyApproved(orderId: string) {
  await safely("approved", async () => {
    const o = await loadOrder(orderId);
    if (!o) return;
    const e = estimateDelivery(o.product.productionDays, o.shipCountryCode, o.approvedAt ?? new Date(), false);
    await sendEmail({
      to: o.customer.email,
      ...approvalConfirmationEmail({
        petName: o.petName,
        orderNumber: o.orderNumber,
        orderUrl: customerOrderUrl(o),
        estimate: formatEstimate(e),
      }),
    });
    await sendEmail({
      to: ownerEmail(),
      ...ownerNotificationEmail({
        headline: "Artwork approved: ready for final file",
        orderNumber: o.orderNumber,
        details: [
          ["Pet", o.petName],
          ["Product", productLabel(o.product)],
          ["Print file needed", `${businessRules.printDpi} DPI at ${o.product.sizeLabel}`],
        ],
        adminUrl: adminOrderUrl(o.id),
      }),
    });
  });
}

export async function notifyShipped(orderId: string, shipment: { carrier?: string | null; trackingNumber?: string | null; trackingUrl?: string | null }) {
  await safely("shipped", async () => {
    const o = await loadOrder(orderId);
    if (!o) return;
    await sendEmail({
      to: o.customer.email,
      ...shippedEmail({ petName: o.petName, orderNumber: o.orderNumber, orderUrl: customerOrderUrl(o), ...shipment }),
    });
  });
}

export async function notifyDelivered(orderId: string) {
  await safely("delivered", async () => {
    const o = await loadOrder(orderId);
    if (!o) return;
    await sendEmail({ to: o.customer.email, ...deliveredEmail({ petName: o.petName, orderUrl: customerOrderUrl(o) }) });
  });
}

export async function sendOrderLink(orderId: string) {
  await safely("order link", async () => {
    const o = await loadOrder(orderId);
    if (!o) return;
    await sendEmail({ to: o.customer.email, ...orderLinkEmail({ orderNumber: o.orderNumber, orderUrl: customerOrderUrl(o) }) });
  });
}
