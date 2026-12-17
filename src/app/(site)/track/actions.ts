"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { hasDatabase } from "@/lib/env";
import { sendOrderLink } from "@/server/orders/notify";

const input = z.object({
  email: z.email(),
  orderNumber: z.string().trim().toUpperCase().max(20),
});

export interface TrackState {
  status: "idle" | "sent" | "error";
  message?: string;
}

const SENT: TrackState = {
  status: "sent",
  message: "If that order exists, we've emailed its private link to the address on the order.",
};

/** Emails the order link. The response never reveals whether an order exists. */
export async function requestOrderLink(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const parsed = input.safeParse({ email: formData.get("email"), orderNumber: formData.get("orderNumber") });
  if (!parsed.success) return { status: "error", message: "Enter your email and order number (e.g. SOM-7K3F9Q)." };
  if (!hasDatabase()) return SENT; // showcase mode: no orders exist yet
  const order = await db.order.findUnique({
    where: { orderNumber: parsed.data.orderNumber },
    select: { id: true, customer: { select: { email: true } } },
  });
  if (order && order.customer.email === parsed.data.email.toLowerCase()) await sendOrderLink(order.id);
  return SENT;
}
