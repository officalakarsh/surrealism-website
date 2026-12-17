/**
 * Returns the configured print provider.
 *
 * - PRODIGI_API_KEY set: Prodigi (sandbox unless PRODIGI_ENV=live).
 * - Not set, outside production: an in-memory mock, so orders can be "sent
 *   to print" and "shipped" locally without real printing.
 * - Not set in production: throws a clear configuration error.
 */
import "server-only";
import { randomUUID } from "node:crypto";
import { serverEnv } from "@/lib/env";
import { ProdigiProvider } from "./prodigi";
import type { FulfillmentProvider, ProviderOrder, Quote } from "./types";

export * from "./types";

/** Development stand-in. Orders "ship" when the admin presses Simulate shipment. */
class MockProvider implements FulfillmentProvider {
  readonly name = "PRODIGI" as const;
  readonly isMock = true;
  private static orders = new Map<string, ProviderOrder>();

  async quote(): Promise<Quote> {
    // No live quote: callers fall back to stored costs.
    throw new Error("Mock provider has no live quotes");
  }

  async createOrder(): Promise<ProviderOrder> {
    const order: ProviderOrder = {
      providerOrderId: `MOCK-${randomUUID().slice(0, 8)}`,
      stage: "IN_PROGRESS",
      rawStatus: "InProgress (mock)",
      shipments: [],
    };
    MockProvider.orders.set(order.providerOrderId, order);
    return order;
  }

  async getOrder(providerOrderId: string): Promise<ProviderOrder> {
    return (
      MockProvider.orders.get(providerOrderId) ?? {
        providerOrderId,
        stage: "IN_PROGRESS",
        rawStatus: "InProgress (mock)",
        shipments: [],
      }
    );
  }
}

let cached: FulfillmentProvider | undefined;

export function getFulfillmentProvider(): FulfillmentProvider {
  if (cached) return cached;
  const env = serverEnv();
  if (env.PRODIGI_API_KEY) {
    cached = new ProdigiProvider(env.PRODIGI_API_KEY, env.PRODIGI_ENV);
  } else if (env.NODE_ENV !== "production") {
    cached = new MockProvider();
  } else {
    throw new Error("Prodigi is not configured. Set PRODIGI_API_KEY in .env (see .env.example).");
  }
  return cached!;
}
