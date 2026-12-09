/** Money helpers. All amounts are integer minor units (cents). */
import { siteConfig } from "@/config/site";

/** Format minor units for display, e.g. 12900 -> "$129". Whole amounts drop ".00". */
export function formatMoney(
  amountCents: number,
  currency: string = siteConfig.currency,
  locale: string = siteConfig.locale,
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
