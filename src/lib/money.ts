/** Money helpers. All amounts are integer minor units (cents / paise). */
import { siteConfig } from "@/config/site";
import { currencyMeta, isCurrency } from "@/lib/currency";

/**
 * Format minor units for display, e.g. 12900 -> "$129", 849900 INR -> "₹8,499".
 * Whole amounts drop ".00". The locale defaults to the currency's own
 * (en-IN groups rupees as 1,00,000).
 */
export function formatMoney(
  amountCents: number,
  currency: string = siteConfig.currency,
  locale: string = isCurrency(currency) ? currencyMeta[currency].locale : siteConfig.locale,
): string {
  if (!Number.isInteger(amountCents)) {
    throw new TypeError(`formatMoney expects integer minor units, got ${amountCents}`);
  }
  const amount = amountCents / 100;
  const whole = amountCents % 100 === 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
