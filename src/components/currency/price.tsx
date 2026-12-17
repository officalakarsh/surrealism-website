import { CURRENCIES, type Currency } from "@/lib/currency";
import { formatMoney } from "@/lib/money";

/**
 * A price in every display currency. All amounts are rendered and CSS shows
 * the one matching <html data-currency> (see globals.css), so it works in
 * static, cached server components without reading cookies.
 */
export function Price({ amounts, className }: { amounts: Record<Currency, number>; className?: string }) {
  return (
    <span className={className}>
      {CURRENCIES.map((c) => (
        <span key={c} data-price={c}>
          {formatMoney(amounts[c], c)}
        </span>
      ))}
    </span>
  );
}

/**
 * Runs before first paint (inlined in <head>): copy the currency cookie to
 * <html data-currency>. Kept tiny and dependency-free on purpose.
 */
export const currencyBootScript = `try{var m=document.cookie.match(/(?:^|; )currency=(USD|INR)/);document.documentElement.dataset.currency=m?m[1]:"USD"}catch(e){}`;
