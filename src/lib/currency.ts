/**
 * Display currencies (pure, unit tested).
 *
 * Every price is defined in the base currency (USD, the printer's currency).
 * Other currencies are derived from it with an owner-set exchange rate:
 *
 * - "price" amounts (what the customer sees as a price tag: the artwork and
 *   print, the paid revision fee) are rounded UP to a clean price ending in
 *   99, e.g. $99 x 85 = 8,415 -> ₹8,499.
 * - "exact" amounts (shipping passed through at cost, fixed coupon values,
 *   coupon minimums) are converted and rounded to the nearest whole unit.
 *
 * Amounts are integer minor units (cents / paise) in and out.
 */

export const BASE_CURRENCY = "USD" as const;
export const CURRENCIES = ["USD", "INR"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** Cookie holding the display currency derived from the visitor's location (set by proxy.ts). */
export const CURRENCY_COOKIE = "currency";
/** Cookie holding the visitor's country code from their network location (set by proxy.ts). */
export const COUNTRY_COOKIE = "country";

/** Countries whose visitors see INR by default (ISO 3166-1 alpha-2). */
export const INR_COUNTRIES = new Set(["IN"]);

export const currencyMeta: Record<Currency, { label: string; symbol: string; locale: string }> = {
  USD: { label: "US dollar", symbol: "$", locale: "en-US" },
  INR: { label: "Indian rupee", symbol: "₹", locale: "en-IN" },
};

export function isCurrency(v: unknown): v is Currency {
  return typeof v === "string" && (CURRENCIES as readonly string[]).includes(v);
}

/** Currency for a country: from the visitor's location for display, from the shipping country at checkout. */
export function currencyForCountry(countryCode: string | null | undefined): Currency {
  return countryCode && INR_COUNTRIES.has(countryCode.toUpperCase()) ? "INR" : BASE_CURRENCY;
}

/** Exchange rates: units of each currency per one US dollar. */
export type Rates = Record<Currency, number>;

export function ratesFrom(inrPerUsd: number): Rates {
  if (!(inrPerUsd > 0)) throw new RangeError(`INR_PER_USD must be positive, got ${inrPerUsd}`);
  return { USD: 1, INR: inrPerUsd };
}

function assertMinorUnits(v: number) {
  if (!Number.isInteger(v) || v < 0) throw new RangeError(`Expected non-negative integer minor units, got ${v}`);
}

/**
 * Convert base-currency (USD) minor units into `currency`.
 * `rate` is units of `currency` per US dollar.
 */
export function convertFromBase(
  usdCents: number,
  currency: Currency,
  rate: number,
  rounding: "price" | "exact",
): number {
  assertMinorUnits(usdCents);
  if (currency === BASE_CURRENCY || usdCents === 0) return usdCents;
  if (!(rate > 0)) throw new RangeError(`Exchange rate must be positive, got ${rate}`);
  const wholeUnits = (usdCents * rate) / 100;
  if (rounding === "exact") return Math.round(wholeUnits) * 100;
  // Round up to the next price ending in 99 (…99, …199, …8,499).
  const nice = Math.ceil((wholeUnits + 1) / 100) * 100 - 1;
  return nice * 100;
}

/** A USD price in every display currency, e.g. { USD: 9900, INR: 849900 }. */
export function localPrices(usdCents: number, rates: Rates): Record<Currency, number> {
  return {
    USD: usdCents,
    INR: convertFromBase(usdCents, "INR", rates.INR, "price"),
  };
}

/**
 * A base-currency price charged on an existing order (e.g. the paid revision
 * fee), in the order's currency at the rate stored when it was placed.
 */
export function priceForOrder(usdCents: number, order: { currency: string; exchangeRate: number }): number {
  if (!isCurrency(order.currency)) throw new RangeError(`Unsupported order currency ${order.currency}`);
  return convertFromBase(usdCents, order.currency, order.exchangeRate, "price");
}
