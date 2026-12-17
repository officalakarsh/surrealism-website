/**
 * Location-based currency. On every page request, read the visitor's country
 * from the hosting platform's geo header, derived from their network with no
 * permission prompt (Vercel: x-vercel-ip-country; Netlify: x-country, or the
 * base64 JSON x-nf-geo; Cloudflare: cf-ipcountry), and store it in two cookies:
 *
 *   country   e.g. "IN": pre-selects the shipping country in the order form
 *   currency  "INR" for India, otherwise "USD": which prices the site shows
 *
 * There is no manual switch. At checkout the currency follows the shipping
 * country instead (see quoteOrder), so someone in India sending a gift to the
 * US pays in dollars.
 *
 * Locally there is no geo header, so the site shows USD. In development you
 * can pretend to be elsewhere with ?country=IN on any page.
 */
import { NextResponse, type NextRequest } from "next/server";
import { COUNTRY_COOKIE, CURRENCY_COOKIE, currencyForCountry } from "@/lib/currency";

const YEAR = 60 * 60 * 24 * 365;

function normalizeCountry(value: string | null | undefined): string | null {
  const v = value?.trim().toUpperCase();
  // "XX" / "T1" are used by CDNs for unknown and Tor traffic.
  return v && /^[A-Z]{2}$/.test(v) && v !== "XX" ? v : null;
}

/** Netlify's x-nf-geo header: base64-encoded JSON with { country: { code } }. */
function netlifyGeoCountry(header: string | null): string | null {
  if (!header) return null;
  try {
    const geo = JSON.parse(atob(header)) as { country?: { code?: string } };
    return geo.country?.code ?? null;
  } catch {
    return null;
  }
}

/** The visitor's country from whichever host the site runs on. */
function headerCountry(headers: Headers): string | null {
  return (
    normalizeCountry(headers.get("x-vercel-ip-country")) ??
    normalizeCountry(headers.get("x-country")) ??
    normalizeCountry(netlifyGeoCountry(headers.get("x-nf-geo"))) ??
    normalizeCountry(headers.get("cf-ipcountry"))
  );
}

export function proxy(request: NextRequest) {
  const devOverride =
    process.env.NODE_ENV !== "production" ? normalizeCountry(request.nextUrl.searchParams.get("country")) : null;
  const country = devOverride ?? headerCountry(request.headers);

  const response = NextResponse.next();
  const set = (name: string, value: string) => {
    // Only send Set-Cookie when something changed, so cached pages stay cacheable.
    if (request.cookies.get(name)?.value === value) return;
    response.cookies.set(name, value, {
      path: "/",
      maxAge: YEAR,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      // Read by the inline script in the root layout and the order form.
      httpOnly: false,
    });
  };

  if (country) {
    set(COUNTRY_COOKIE, country);
    set(CURRENCY_COOKIE, currencyForCountry(country));
  } else if (!request.cookies.has(CURRENCY_COOKIE)) {
    set(CURRENCY_COOKIE, currencyForCountry(null));
  }
  return response;
}

export const config = {
  // Pages only: no API routes, build assets, images, icons or the service worker.
  matcher: [
    "/((?!api|_next/static|_next/image|samples|icons|favicon.ico|sw.js|manifest.webmanifest|.*\\.(?:png|jpg|webp|svg|ico|txt|xml)$).*)",
  ],
};
