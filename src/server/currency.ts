/** Server-side currency helpers: the owner's exchange rate and the visitor's choice. */
import "server-only";
import { cookies } from "next/headers";
import { CURRENCY_COOKIE, isCurrency, ratesFrom, BASE_CURRENCY, type Currency, type Rates } from "@/lib/currency";
import { serverEnv } from "@/lib/env";

/** Exchange rates from INR_PER_USD in .env. */
export function getRates(): Rates {
  return ratesFrom(serverEnv().INR_PER_USD);
}

/** The visitor's display currency from the cookie set by proxy.ts or the header toggle. */
export async function requestCurrency(): Promise<Currency> {
  const value = (await cookies()).get(CURRENCY_COOKIE)?.value;
  return isCurrency(value) ? value : BASE_CURRENCY;
}
