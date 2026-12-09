import type { ReactNode } from "react";
import { Frame } from "@/components/ui/frame";
import { cn } from "@/lib/cn";

interface WallMockupProps {
  /** The artwork (fills a 3:4 area). */
  children: ReactNode;
  tone?: "black" | "white" | "natural" | "gold" | "none";
  /** Artwork width as a share of the wall, to suggest print size. */
  scale?: number;
  className?: string;
}

/**
 * A softly lit interior wall with a sideboard, showing how the framed piece
 * looks at home. Pure CSS, so it is reused by the home page and the order wizard.
 */
export function WallMockup({ children, tone = "black", scale = 0.34, className }: WallMockupProps) {
  return (
    <div
      className={cn("relative aspect-[16/11] w-full overflow-hidden rounded-card", className)}
      style={{
        background: "radial-gradient(ellipse at 50% 20%, #3a3350 0%, #24203a 45%, #15121f 100%)",
      }}
    >
      {/* picture light glow */}
      <div className="absolute top-0 left-1/2 h-2/3 w-2/3 -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgb(246_231_189/0.22),transparent_70%)]" />
      {/* skirting and floor */}
      <div className="absolute inset-x-0 bottom-0 h-[14%] bg-gradient-to-b from-[#1a1626] to-[#0e0c16]" />
      {/* sideboard */}
      <div className="absolute bottom-[14%] left-1/2 h-[16%] w-[54%] -translate-x-1/2 rounded-t-sm bg-gradient-to-b from-[#3b2b22] to-[#21170f] shadow-[0_20px_40px_rgb(0_0_0/0.6)]">
        <div className="absolute inset-x-[6%] top-[30%] h-px bg-black/40" />
        <div className="absolute -bottom-[22%] left-[8%] h-[22%] w-[3%] bg-[#21170f]" />
        <div className="absolute right-[8%] -bottom-[22%] h-[22%] w-[3%] bg-[#21170f]" />
      </div>
      {/* vase */}
      <div className="absolute bottom-[30%] left-[30%] h-[14%] w-[5%] rounded-t-full bg-gradient-to-b from-gold-500 to-gold-700 opacity-80" />
      {/* artwork */}
      <div
        className="absolute top-[8%] left-1/2 -translate-x-1/2"
        style={{ width: `${Math.round(scale * 100)}%` }}
      >
        <Frame tone={tone}>
          <div className="relative aspect-[3/4]">{children}</div>
        </Frame>
      </div>
    </div>
  );
}
