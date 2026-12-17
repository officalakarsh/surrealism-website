"use client";

/**
 * The visitor's display currency in the browser, from their location (see
 * proxy.ts). The root layout's inline script copies the `currency` cookie to
 * <html data-currency> before first paint, and CSS shows the matching <Price>
 * amount, so static pages never flash the wrong currency.
 */
import { useSyncExternalStore } from "react";
import { BASE_CURRENCY, COUNTRY_COOKIE, isCurrency, type Currency } from "@/lib/currency";

const noSubscription = () => () => {};

function read(): Currency {
  const v = document.documentElement.dataset.currency;
  return isCurrency(v) ? v : BASE_CURRENCY;
}

/** Current display currency (USD during server rendering). */
export function useCurrency(): Currency {
  return useSyncExternalStore(noSubscription, read, () => BASE_CURRENCY);
}

/** The visitor's country code from their network location, if known. */
export function locatedCountry(): string | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COUNTRY_COOKIE}=([A-Z]{2})`));
  return m ? m[1] : null;
}
