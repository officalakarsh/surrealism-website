/**
 * Prodigi Print API v4 client.
 * Docs: https://www.prodigi.com/print-api/docs/reference/
 *
 * Sandbox: https://api.sandbox.prodigi.com/v4.0 (no real printing or charges)
 * Live:    https://api.prodigi.com/v4.0
 */
import "server-only";
import { z } from "zod";
import {
  FulfillmentError,
  type CreateOrderRequest,
  type FulfillmentProvider,
  type ProviderOrder,
  type ProviderOrderStage,
  type Quote,
  type QuoteRequest,
} from "./types";

const money = z.object({ amount: z.string(), currency: z.string() });

const quoteResponse = z.object({
  outcome: z.string(),
  quotes: z
    .array(
      z.object({
        shipmentMethod: z.string().optional(),
        costSummary: z.object({ items: money, shipping: money }),
      }),
    )
    .default([]),
});

const orderSchema = z.object({
  id: z.string(),
  status: z.object({ stage: z.string() }).loose(),
  shipments: z
    .array(
      z
        .object({
          id: z.string(),
          status: z.string().optional(),
          dispatchDate: z.string().nullish(),
          carrier: z.object({ name: z.string().nullish(), service: z.string().nullish() }).nullish(),
          tracking: z.object({ number: z.string().nullish(), url: z.string().nullish() }).nullish(),
        })
        .loose(),
    )
    .default([]),
});

const orderResponse = z.object({ outcome: z.string(), order: orderSchema });

/** "12.50" -> 1250 */
export function toMinorUnits(amount: string): number {
  const value = Number(amount);
  if (!Number.isFinite(value)) throw new FulfillmentError(`Invalid amount from Prodigi: ${amount}`);
  return Math.round(value * 100);
}

export function mapStage(stage: string): ProviderOrderStage {
  switch (stage) {
    case "Complete":
      return "COMPLETE";
    case "Cancelled":
      return "CANCELLED";
    case "OnHold":
    case "Draft":
      return "ON_HOLD";
    default:
      return "IN_PROGRESS";
  }
}

/** Map a Prodigi order payload (API response or webhook data) to our shape. */
export function mapProdigiOrder(raw: unknown): ProviderOrder {
  const order = orderSchema.parse(raw);
  return {
    providerOrderId: order.id,
    stage: mapStage(order.status.stage),
    rawStatus: order.status.stage,
    shipments: order.shipments.map((s) => ({
      providerShipmentId: s.id,
      carrier: [s.carrier?.name, s.carrier?.service].filter(Boolean).join(" ") || null,
      trackingNumber: s.tracking?.number ?? null,
      trackingUrl: s.tracking?.url ?? null,
      shippedAt: s.dispatchDate ? new Date(s.dispatchDate) : null,
    })),
  };
}

export class ProdigiProvider implements FulfillmentProvider {
  readonly name = "PRODIGI" as const;
  readonly isMock = false;
  private readonly baseUrl: string;

  constructor(
    private readonly apiKey: string,
    env: "sandbox" | "live",
  ) {
    this.baseUrl =
      env === "live" ? "https://api.prodigi.com/v4.0" : "https://api.sandbox.prodigi.com/v4.0";
  }

  private async request<T>(path: string, init: RequestInit, schema: z.ZodType<T>): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { "X-API-Key": this.apiKey, "Content-Type": "application/json", ...init.headers },
      signal: AbortSignal.timeout(20_000),
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      throw new FulfillmentError(`Prodigi ${init.method ?? "GET"} ${path} failed (${res.status})`, body);
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new FulfillmentError(`Unexpected Prodigi response for ${path}`, body);
    }
    return parsed.data;
  }

  async quote(req: QuoteRequest): Promise<Quote> {
    const data = await this.request(
      "/quotes",
      {
        method: "POST",
        body: JSON.stringify({
          shippingMethod: "Standard",
          destinationCountryCode: req.countryCode,
          currencyCode: req.currency,
          items: [
            {
              sku: req.sku,
              copies: 1,
              attributes: req.attributes ?? {},
              assets: [{ printArea: "default" }],
            },
          ],
        }),
      },
      quoteResponse,
    );
    const q = data.quotes[0];
    if (!q) throw new FulfillmentError("Prodigi returned no quote", data);
    if (q.costSummary.items.currency !== req.currency || q.costSummary.shipping.currency !== req.currency) {
      throw new FulfillmentError(`Prodigi quoted in ${q.costSummary.items.currency}, expected ${req.currency}`);
    }
    return {
      itemCostCents: toMinorUnits(q.costSummary.items.amount),
      shippingCostCents: toMinorUnits(q.costSummary.shipping.amount),
      currency: req.currency,
    };
  }

  async createOrder(req: CreateOrderRequest): Promise<ProviderOrder> {
    const a = req.address;
    const data = await this.request(
      "/orders",
      {
        method: "POST",
        // Prodigi treats a repeated merchantReference + idempotency key as the same order.
        headers: { "Idempotency-Key": req.reference },
        body: JSON.stringify({
          merchantReference: req.reference,
          shippingMethod: "Standard",
          callbackUrl: req.callbackUrl,
          recipient: {
            name: a.name,
            email: a.email ?? undefined,
            phoneNumber: a.phone ?? undefined,
            address: {
              line1: a.line1,
              line2: a.line2 ?? undefined,
              postalOrZipCode: a.postalCode,
              countryCode: a.countryCode,
              townOrCity: a.city,
              stateOrCounty: a.state ?? undefined,
            },
          },
          items: [
            {
              merchantReference: `${req.reference}-1`,
              sku: req.sku,
              copies: 1,
              sizing: "fillPrintArea",
              attributes: req.attributes ?? {},
              assets: [{ printArea: "default", url: req.fileUrl }],
            },
          ],
        }),
      },
      orderResponse,
    );
    return mapProdigiOrder(data.order);
  }

  async getOrder(providerOrderId: string): Promise<ProviderOrder> {
    const data = await this.request(
      `/orders/${encodeURIComponent(providerOrderId)}`,
      { method: "GET" },
      orderResponse,
    );
    return mapProdigiOrder(data.order);
  }
}
