import { DreamArt } from "@/components/art/dream-art";
import { cn } from "@/lib/cn";

/**
 * Decorative phone showing the installed app's order screen (a sample
 * portrait with its preview ready). Purely visual: hidden from screen readers.
 */
export function PhoneMockup({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative aspect-[9/19] w-full rounded-[2.75rem] border border-white/10 bg-ink-950 p-2.5",
        "shadow-[0_40px_90px_rgb(0_0_0/0.65),0_0_0_1px_rgb(226_189_101/0.15),inset_0_0_0_1px_rgb(255_255_255/0.04)]",
        className,
      )}
    >
      {/* Side buttons */}
      <span className="absolute top-28 -left-[3px] h-10 w-[3px] rounded-l bg-ink-700" />
      <span className="absolute top-44 -left-[3px] h-16 w-[3px] rounded-l bg-ink-700" />
      <span className="absolute top-36 -right-[3px] h-20 w-[3px] rounded-r bg-ink-700" />

      {/* Screen */}
      <div className="relative flex h-full flex-col overflow-hidden rounded-[2.2rem] bg-gradient-to-b from-[#120d20] via-ink-950 to-ink-950">
        <div className="absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_at_top,rgb(108_69_216/0.35),transparent_70%)]" />

        {/* Status bar + dynamic island */}
        <div className="relative flex items-center justify-between px-6 pt-3 text-[10px] font-medium text-cream-100">
          <span>9:41</span>
          <span className="absolute top-2 left-1/2 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-[2px] border border-cream-100/80" />
          </span>
        </div>

        {/* App bar */}
        <div className="relative mt-4 flex items-center gap-2 px-5">
          <svg viewBox="0 0 32 32" className="h-5 w-5 text-gold-400">
            <circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
            <path d="M21 6.5a10 10 0 1 0 0 19 12 12 0 0 1 0-19Z" fill="currentColor" />
            <circle cx="20" cy="16" r="2.2" fill="var(--color-violet-300)" />
          </svg>
          <span className="font-display text-base text-cream-50">Somnia Pets</span>
        </div>

        {/* Order card */}
        <div className="relative mt-4 flex flex-1 flex-col gap-3 px-4">
          <p className="text-[9px] font-medium tracking-eyebrow text-gold-400 uppercase">Your commission</p>
          <p className="-mt-1 font-display text-xl leading-tight text-cream-50">Raja&apos;s portrait</p>
          <div className="rounded-lg bg-[#2a2018] p-1.5 shadow-[0_14px_30px_rgb(0_0_0/0.55)]">
            <div className="bg-[#f7f4ee] p-[7%]">
              <div className="relative aspect-[4/5] overflow-hidden">
                <DreamArt seed="cosmic:dog:phone" sizes="240px" hideLabel />
                <span className="absolute inset-0 flex items-center justify-center font-display text-lg tracking-[0.3em] text-white/35 rotate-[-24deg]">
                  PREVIEW
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-gold-400/10 px-3 py-1.5 text-[10px] text-gold-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-400" />
            Preview ready, take a look
          </div>
          <div className="grid grid-cols-2 gap-2">
            <span className="rounded-full bg-gold-400 py-2 text-center text-[10px] font-medium text-ink-950">Approve</span>
            <span className="rounded-full border border-cream-50/20 py-2 text-center text-[10px] text-cream-100">Request change</span>
          </div>
        </div>

        {/* Tab bar */}
        <div className="relative mt-3 grid grid-cols-4 border-t border-white/5 px-3 pt-2.5 pb-5 text-center text-[8px] text-cream-400">
          {["Home", "Gallery", "Order", "Track"].map((t, i) => (
            <span key={t} className={cn("flex flex-col items-center gap-1", i === 3 && "text-gold-300")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", i === 3 ? "bg-gold-400" : "bg-cream-400/40")} />
              {t}
            </span>
          ))}
        </div>
        <span className="absolute bottom-1.5 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-cream-50/60" />
      </div>
    </div>
  );
}
