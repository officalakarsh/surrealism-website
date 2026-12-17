import "server-only";
import { serverEnv } from "@/lib/env";
import { decrypt } from "@/server/security";

export const siteUrl = () => serverEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

/** The customer's private magic-link URL for an order. */
export function customerOrderUrl(order: { accessTokenEnc: string }): string {
  return `${siteUrl()}/orders/${decrypt(order.accessTokenEnc)}`;
}

export function adminOrderUrl(orderId: string): string {
  return `${siteUrl()}/admin/orders/${orderId}`;
}
