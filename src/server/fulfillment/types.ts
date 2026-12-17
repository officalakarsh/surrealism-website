/**
 * Print-on-demand provider interface. Prodigi is the first implementation;
 * Gelato or Printful can be added by implementing the same interface and
 * registering it in ./index.ts.
 */

export interface ShippingAddress {
  name: string;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postalCode: string;
  /** ISO 3166-1 alpha-2 */
  countryCode: string;
  phone?: string | null;
  email?: string | null;
}

export interface QuoteRequest {
  sku: string;
  attributes?: Record<string, string> | null;
  countryCode: string;
  currency: string;
}

export interface Quote {
  /** Printer's price for the item, minor units. */
  itemCostCents: number;
  /** Printer's shipping price, minor units. */
  shippingCostCents: number;
  currency: string;
}

export interface CreateOrderRequest {
  /** Our order number, sent as the merchant reference. */
  reference: string;
  sku: string;
  attributes?: Record<string, string> | null;
  /** Publicly fetchable (signed) URL of the print-ready file. */
  fileUrl: string;
  address: ShippingAddress;
  /** URL the provider calls with status updates. */
  callbackUrl: string;
}

export type ProviderOrderStage = "IN_PROGRESS" | "COMPLETE" | "CANCELLED" | "ON_HOLD";

export interface ProviderShipment {
  providerShipmentId: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  shippedAt?: Date | null;
}

export interface ProviderOrder {
  providerOrderId: string;
  stage: ProviderOrderStage;
  /** Raw provider status for debugging and display in the admin. */
  rawStatus: string;
  shipments: ProviderShipment[];
}

export interface FulfillmentProvider {
  readonly name: "PRODIGI" | "GELATO" | "PRINTFUL";
  /** True when this is the development mock (no real printing). */
  readonly isMock: boolean;
  quote(req: QuoteRequest): Promise<Quote>;
  createOrder(req: CreateOrderRequest): Promise<ProviderOrder>;
  getOrder(providerOrderId: string): Promise<ProviderOrder>;
}

export class FulfillmentError extends Error {
  constructor(
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "FulfillmentError";
  }
}
