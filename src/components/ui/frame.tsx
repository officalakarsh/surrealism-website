import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface FrameProps {
  children: ReactNode;
  /** Frame moulding colour. "none" gives a frameless canvas look. */
  tone?: "black" | "white" | "natural" | "gold" | "none";
  /** Show a white mat between the frame and the art. */
  mat?: boolean;
  className?: string;
}

const tones = {
  black: "bg-[#111] p-[3%]",
  white: "bg-[#f4f1ea] p-[3%]",
  natural: "bg-[linear-gradient(135deg,#c79a63,#a9773f_45%,#c99d68)] p-[3%]",
  gold: "bg-[linear-gradient(135deg,var(--color-gold-300),var(--color-gold-600)_50%,var(--color-gold-400))] p-[3%]",
  none: "p-0",
} as const;

/**
 * Picture frame wrapper used for artwork across the site, and later for the
 * framed-art wall mockup and the live product preview in the order wizard.
 */
export function Frame({ children, tone = "black", mat = true, className }: FrameProps) {
  return (
    <div className={cn("relative rounded-frame shadow-frame", tones[tone], className)}>
      <div
        className={cn("relative overflow-hidden", mat && tone !== "none" && "bg-[#f7f4ee] p-[7%]")}
      >
        <div className="relative overflow-hidden shadow-[inset_0_0_12px_rgb(0_0_0/0.35)]">
          {children}
        </div>
      </div>
    </div>
  );
}
