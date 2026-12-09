export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: "What kind of photos work best?",
    a: "Clear, well-lit photos where your pet's face is visible and in focus. Natural daylight is ideal. Send 1 to 5 photos; different angles help us capture markings and personality.",
  },
  {
    q: "Do I see the artwork before it's printed?",
    a: "Always. We email you a watermarked preview first. Nothing is printed until you approve it.",
  },
  {
    q: "What if I'd like changes?",
    a: "Two revisions are included free. Just tell us what to adjust. Further revisions are available for a small fee.",
  },
  {
    q: "How long does it take?",
    a: "Your first preview usually arrives within 2–4 days. After approval, printing and framing take a few days, then shipping is typically 3–7 days in the US and 7–14 days internationally.",
  },
  {
    q: "How is the artwork made?",
    a: "Each piece is directed and refined by our artist using AI image tools and hand finishing, then prepared as a high-resolution print file at 300 DPI for your chosen size.",
  },
  {
    q: "Can I return my portrait?",
    a: "Because every piece is custom-made, we can't accept returns for change of mind. If your print arrives damaged, send us a photo and we'll reprint it free of charge.",
  },
  {
    q: "Where do you ship?",
    a: "We ship to the US, Canada, the UK, Europe, Australia and New Zealand. Prints are produced by our fine-art printing partner close to you whenever possible.",
  },
];

/** Accessible accordion built on native <details>; no JS needed. */
export function Faq({ items = FAQ_ITEMS }: { items?: FaqItem[] }) {
  return (
    <div className="divide-y divide-ink-700 border-y border-ink-700">
      {items.map((item) => (
        <details key={item.q} className="group py-2">
          <summary className="flex cursor-pointer items-center justify-between gap-6 py-4 font-display text-2xl text-cream-50 transition-colors hover:text-gold-300">
            {item.q}
            <span aria-hidden className="relative h-4 w-4 shrink-0">
              <span className="absolute inset-x-0 top-1/2 h-px bg-gold-400" />
              <span className="absolute inset-y-0 left-1/2 w-px bg-gold-400 transition-transform duration-300 group-open:rotate-90 group-open:opacity-0" />
            </span>
          </summary>
          <p className="max-w-3xl pb-5 leading-relaxed text-cream-300">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
