/**
 * Create an order (PENDING_PAYMENT) from validated wizard input, then start
 * payment. Prices are recalculated here; the client never sends amounts.
 */
import "server-only";
import { siteConfig } from "@/config/site";
import { db } from "@/lib/db";
import { orderInput, type OrderInput } from "@/lib/order-schema";
import { startCheckout } from "@/server/payments";
import { encrypt, generateOrderNumber, randomToken, sha256 } from "@/server/security";
import { readReceipt } from "@/server/uploads";
import { quoteOrder } from "./quote";

export class OrderInputError extends Error {
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(message);
    this.name = "OrderInputError";
  }
}

export async function createOrderAndCheckout(raw: OrderInput): Promise<{ checkoutUrl: string; orderNumber: string }> {
  const parsed = orderInput.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new OrderInputError(issue?.message ?? "Please check your order details.", issue?.path.join("."));
  }
  const input = parsed.data;

  // Photos: only receipts we signed, for this browser's upload session.
  const photos = await Promise.all(input.photos.map((r) => readReceipt(r)));
  if (new Set(photos.map((p) => p.key)).size !== photos.length) {
    throw new OrderInputError("The same photo was added twice.", "photos");
  }

  const style = await db.style.findFirst({ where: { id: input.styleId, active: true } });
  if (!style) throw new OrderInputError("That style is no longer available.", "styleId");

  const quote = await quoteOrder({
    productId: input.productId,
    countryCode: input.shipCountryCode,
    couponCode: input.couponCode,
  });
  if (!quote) throw new OrderInputError("That product is no longer available.", "productId");
  if (input.couponCode && quote.couponError) throw new OrderInputError(quote.couponError, "couponCode");

  const token = randomToken();
  const email = input.email.toLowerCase();

  const { order, payment } = await db.$transaction(async (tx) => {
    const customer = await tx.customer.upsert({
      where: { email },
      update: { name: input.customerName, phone: input.phone ?? undefined },
      create: { email, name: input.customerName, phone: input.phone },
    });

    // Retry on the (unlikely) order-number collision.
    let orderNumber = generateOrderNumber(siteConfig.orderNumberPrefix);
    while (await tx.order.findUnique({ where: { orderNumber }, select: { id: true } })) {
      orderNumber = generateOrderNumber(siteConfig.orderNumberPrefix);
    }

    const order = await tx.order.create({
      data: {
        orderNumber,
        status: "PENDING_PAYMENT",
        accessTokenHash: sha256(token),
        accessTokenEnc: encrypt(token),
        customerId: customer.id,
        petType: input.petType,
        petName: input.petName,
        styleId: style.id,
        notes: input.notes,
        galleryConsent: input.galleryConsent,
        productId: input.productId,
        currency: quote.currency,
        costCurrency: quote.costCurrency,
        exchangeRate: quote.exchangeRate,
        productCostCents: quote.productCostCents,
        creativeFeeCents: quote.creativeFeeCents,
        shippingCostCents: quote.shippingCostCents,
        shippingPriceCents: quote.breakdown.shippingPriceCents,
        discountCents: quote.breakdown.discountCents,
        taxCents: quote.breakdown.taxCents,
        totalCents: quote.breakdown.totalCents,
        couponId: quote.coupon?.id,
        shipName: input.shipName,
        shipLine1: input.shipLine1,
        shipLine2: input.shipLine2,
        shipCity: input.shipCity,
        shipState: input.shipState,
        shipPostalCode: input.shipPostalCode,
        shipCountryCode: input.shipCountryCode,
        shipPhone: input.phone,
        photos: {
          create: photos.map((p, i) => ({
            storageKey: p.key,
            originalFilename: p.filename,
            mimeType: p.mimeType,
            sizeBytes: p.sizeBytes,
            widthPx: p.widthPx,
            heightPx: p.heightPx,
            sortOrder: i,
          })),
        },
      },
    });

    const payment = await tx.payment.create({
      data: { orderId: order.id, purpose: "ORDER", amountCents: order.totalCents, currency: order.currency },
    });
    return { order, payment };
  });

  const checkoutUrl = await startCheckout(payment.id);
  return { checkoutUrl, orderNumber: order.orderNumber };
}
