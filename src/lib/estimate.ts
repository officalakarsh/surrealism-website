/**
 * Delivery estimate = creation time + printer production + transit.
 * Pure functions so they can run on server and client and be unit tested.
 */
import { businessRules } from "@/config/site";

export interface DeliveryEstimate {
  minDays: number;
  maxDays: number;
  earliest: Date;
  latest: Date;
}

export function transitDays(countryCode: string | null | undefined) {
  return !countryCode || countryCode === businessRules.homeCountry
    ? businessRules.shippingDays.domestic
    : businessRules.shippingDays.international;
}

/**
 * @param productionDays the product's typical production days at the printer
 * @param countryCode destination (ISO alpha-2); unknown means domestic
 * @param from start date (order date, or approval date once approved)
 * @param includeCreation false once the artwork is approved
 */
export function estimateDelivery(
  productionDays: number,
  countryCode: string | null | undefined,
  from: Date = new Date(),
  includeCreation = true,
): DeliveryEstimate {
  const transit = transitDays(countryCode);
  const creation = includeCreation ? businessRules.creationDays : { min: 0, max: 0 };
  const minDays = creation.min + productionDays + transit.min;
  const maxDays = creation.max + productionDays + 2 + transit.max; // +2 production buffer
  const addDays = (d: number) => new Date(from.getTime() + d * 86_400_000);
  return { minDays, maxDays, earliest: addDays(minDays), latest: addDays(maxDays) };
}

/** "Mar 3 – Mar 12" style range. */
export function formatEstimate(e: Pick<DeliveryEstimate, "earliest" | "latest">, locale = "en-US"): string {
  const fmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  return `${fmt.format(e.earliest)} – ${fmt.format(e.latest)}`;
}
