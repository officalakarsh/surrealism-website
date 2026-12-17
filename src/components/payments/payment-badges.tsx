import { cn } from "@/lib/cn";

/**
 * Accepted payment methods. Checkout is hosted by Stripe, which shows Apple Pay
 * on Apple devices with a card in Wallet and Google Pay in Chrome/Android when
 * the customer has a saved card; everyone else pays by card. (Text badges on
 * purpose: the official wallet marks have strict usage rules.)
 */
const METHODS = ["Apple Pay", "Google Pay", "Visa", "Mastercard", "Amex"] as const;

export function PaymentBadges({ className, note = true }: { className?: string; note?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <ul className="flex flex-wrap gap-1.5" aria-label="Accepted payment methods">
        {METHODS.map((m) => (
          <li
            key={m}
            className="rounded-md border border-ink-600 bg-ink-900/60 px-2 py-0.5 text-[11px] font-medium text-cream-200"
          >
            {m}
          </li>
        ))}
      </ul>
      {note && (
        <p className="flex items-center gap-1.5 text-xs text-cream-400">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-gold-400" aria-hidden>
            <rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          Secure checkout by Stripe. We never see your card details.
        </p>
      )}
    </div>
  );
}
