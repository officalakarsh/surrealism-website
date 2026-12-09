/**
 * Generated placeholder artwork (SVG). It is drawn from a seed, so the same
 * seed always gives the same picture.
 *
 * Seed format: "<style-slug>:<pet>:<n>", e.g. "cosmic:cat:2". Unknown parts are
 * derived from a hash of the seed. Used until real artwork is uploaded; every
 * image carries a small "Sample" label so it is never mistaken for a real
 * customer commission.
 *
 * variant="photo" renders a plain "snapshot" of the same pet for the
 * before/after slider.
 */
import { cn } from "@/lib/cn";

type StyleKey =
  "dreamscape" | "cosmic" | "melting-clocks" | "royal-surreal" | "underwater" | "floral-fantasy";
type Pet = "cat" | "dog";

const STYLE_KEYS: StyleKey[] = [
  "dreamscape",
  "cosmic",
  "melting-clocks",
  "royal-surreal",
  "underwater",
  "floral-fantasy",
];

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseSeed(seed: string): { style: StyleKey; pet: Pet; h: number } {
  const parts = seed.toLowerCase().split(":");
  const h = hash(seed);
  const style = (STYLE_KEYS.find((s) => parts.includes(s)) ??
    STYLE_KEYS[h % STYLE_KEYS.length]) as StyleKey;
  const pet: Pet = parts.includes("cat")
    ? "cat"
    : parts.includes("dog")
      ? "dog"
      : h % 2
        ? "cat"
        : "dog";
  return { style, pet, h };
}

interface Palette {
  sky: [string, string, string];
  accent: string;
  accent2: string;
  petFill: string;
  rim: string;
}

const PALETTES: Record<StyleKey, Palette> = {
  dreamscape: {
    sky: ["#2a1f4d", "#a86fb0", "#f4b89a"],
    accent: "#fde7c8",
    accent2: "#cdbcff",
    petFill: "#1b1530",
    rim: "#f6e7bd",
  },
  cosmic: {
    sky: ["#05030d", "#2b145e", "#0f5f63"],
    accent: "#94f1e5",
    accent2: "#ab90ff",
    petFill: "#0b0816",
    rim: "#94f1e5",
  },
  "melting-clocks": {
    sky: ["#3b2a4a", "#d98b4b", "#f2d39a"],
    accent: "#f6e7bd",
    accent2: "#7d5c1f",
    petFill: "#2a1a12",
    rim: "#eed592",
  },
  "royal-surreal": {
    sky: ["#0f1a14", "#2c1a22", "#4a1f2a"],
    accent: "#e2bd65",
    accent2: "#8c66f6",
    petFill: "#140c10",
    rim: "#e2bd65",
  },
  underwater: {
    sky: ["#031a2a", "#0b4f63", "#26b6a6"],
    accent: "#94f1e5",
    accent2: "#cdbcff",
    petFill: "#04121c",
    rim: "#94f1e5",
  },
  "floral-fantasy": {
    sky: ["#3a1530", "#b0507a", "#f3c48a"],
    accent: "#fbd3e0",
    accent2: "#f6e7bd",
    petFill: "#2a0f20",
    rim: "#fde7c8",
  },
};

/** Sitting pet silhouette, centred at (150, 300) in a 300x400 viewBox. */
function PetShape({ pet, fill, rim, id }: { pet: Pet; fill: string; rim: string; id: string }) {
  const stroke = { stroke: rim, strokeWidth: 1.4, strokeOpacity: 0.85 };
  if (pet === "cat") {
    return (
      <g filter={`url(#${id}-glow)`}>
        <path
          d="M196 352 C 250 350, 262 300, 236 286 C 222 279, 214 292, 226 298 C 240 306, 228 334, 196 338 Z"
          fill={fill}
          {...stroke}
        />
        <path
          d="M104 360 C 96 300, 112 250, 150 244 C 188 250, 204 300, 196 360 Z"
          fill={fill}
          {...stroke}
        />
        <path d="M122 214 L 116 168 L 142 196 Z" fill={fill} {...stroke} />
        <path d="M178 214 L 184 168 L 158 196 Z" fill={fill} {...stroke} />
        <ellipse cx="150" cy="222" rx="34" ry="31" fill={fill} {...stroke} />
        <ellipse cx="137" cy="219" rx="4.5" ry="6" fill={rim} />
        <ellipse cx="163" cy="219" rx="4.5" ry="6" fill={rim} />
      </g>
    );
  }
  return (
    <g filter={`url(#${id}-glow)`}>
      <path
        d="M98 362 C 92 300, 110 256, 150 250 C 190 256, 208 300, 202 362 Z"
        fill={fill}
        {...stroke}
      />
      <ellipse cx="150" cy="218" rx="38" ry="36" fill={fill} {...stroke} />
      <ellipse cx="150" cy="242" rx="20" ry="15" fill={fill} {...stroke} />
      <path
        d="M114 198 C 96 210, 98 248, 112 256 C 122 240, 124 216, 120 200 Z"
        fill={fill}
        {...stroke}
      />
      <path
        d="M186 198 C 204 210, 202 248, 188 256 C 178 240, 176 216, 180 200 Z"
        fill={fill}
        {...stroke}
      />
      <ellipse cx="150" cy="236" rx="6" ry="4.5" fill={rim} />
      <circle cx="136" cy="212" r="4.5" fill={rim} />
      <circle cx="164" cy="212" r="4.5" fill={rim} />
    </g>
  );
}

function Scenery({
  style,
  p,
  seed,
  id,
}: {
  style: StyleKey;
  p: Palette;
  seed: number;
  id: string;
}) {
  // Create the PRNG here (not in the parent) so re-renders always restart the sequence.
  const r = rng(seed);
  switch (style) {
    case "cosmic":
      return (
        <g>
          {Array.from({ length: 70 }, (_, i) => (
            <circle
              key={i}
              cx={r() * 300}
              cy={r() * 400}
              r={r() * 1.3 + 0.2}
              fill="#fff"
              opacity={r() * 0.8 + 0.2}
            />
          ))}
          <ellipse
            cx={80 + r() * 140}
            cy={120 + r() * 60}
            rx="120"
            ry="70"
            fill={p.accent2}
            opacity="0.18"
            filter={`url(#${id}-blur)`}
          />
          <circle cx={60 + r() * 40} cy={70 + r() * 40} r="26" fill={`url(#${id}-orb)`} />
          <ellipse
            cx="72"
            cy="88"
            rx="44"
            ry="8"
            fill="none"
            stroke={p.accent}
            strokeOpacity="0.6"
            transform="rotate(-18 72 88)"
          />
          <circle cx={230 + r() * 30} cy={50 + r() * 40} r="10" fill={p.accent2} opacity="0.85" />
          <path d="M0 380 Q 150 330 300 380 L 300 400 L 0 400 Z" fill={p.accent2} opacity="0.12" />
        </g>
      );
    case "melting-clocks":
      return (
        <g>
          <circle cx="225" cy="95" r="38" fill={p.accent} opacity="0.85" />
          <path d="M0 330 L 300 300 L 300 400 L 0 400 Z" fill="#7a4a2a" opacity="0.55" />
          <path d="M20 250 L 70 250 L 70 262 L 22 262 Z" fill={p.accent2} />
          <g transform={`translate(${20 + r() * 20} 200)`}>
            <path
              d="M0 0 C 30 -10, 70 -6, 78 10 C 84 24, 70 30, 64 54 C 60 70, 50 74, 48 58 C 46 40, 20 34, 6 24 C -4 16, -6 4, 0 0 Z"
              fill={p.accent}
              stroke={p.accent2}
              strokeWidth="2"
            />
            <path d="M38 10 L 38 22 L 48 26" stroke={p.accent2} strokeWidth="2" fill="none" />
          </g>
          <g transform={`translate(${200 + r() * 30} 250) rotate(14)`}>
            <path
              d="M0 0 C 26 -8, 56 -4, 60 8 C 64 20, 50 22, 46 44 C 42 56, 34 56, 34 44 C 34 30, 14 26, 4 18 C -4 12, -4 2, 0 0 Z"
              fill={p.accent}
              stroke={p.accent2}
              strokeWidth="2"
              opacity="0.9"
            />
          </g>
          <path d="M210 356 L 300 330 L 300 360 Z" fill="#000" opacity="0.2" />
        </g>
      );
    case "royal-surreal":
      return (
        <g>
          <path d="M0 0 L 300 0 L 300 400 L 0 400 Z" fill={`url(#${id}-velvet)`} opacity="0.7" />
          <ellipse
            cx="150"
            cy="235"
            rx="112"
            ry="150"
            fill="none"
            stroke={p.accent}
            strokeWidth="6"
            opacity="0.85"
          />
          <ellipse
            cx="150"
            cy="235"
            rx="102"
            ry="140"
            fill="none"
            stroke={p.accent}
            strokeWidth="1"
            opacity="0.5"
          />
          <path
            d="M108 262 Q 150 290 192 262 Q 196 276 150 296 Q 104 276 108 262 Z"
            fill="#f3ede0"
            opacity="0.9"
          />
          <g transform={`translate(${40 + r() * 30} ${60 + r() * 40})`} opacity="0.85">
            <path
              d="M0 10 C 12 0, 30 0, 40 10 C 30 20, 12 20, 0 10 Z M40 10 L 52 2 L 52 18 Z"
              fill={p.accent2}
            />
          </g>
          <g transform={`translate(${210 + r() * 30} ${40 + r() * 30})`} opacity="0.7">
            <rect x="0" y="0" width="28" height="44" fill="#0b0b18" stroke={p.accent} />
            <rect x="4" y="4" width="20" height="36" fill={p.accent2} opacity="0.35" />
          </g>
        </g>
      );
    case "underwater":
      return (
        <g>
          {[40, 110, 190, 250].map((x, i) => (
            <path
              key={i}
              d={`M${x} 0 L ${x + 30} 0 L ${x + 80} 400 L ${x + 20} 400 Z`}
              fill={p.accent}
              opacity="0.06"
            />
          ))}
          {Array.from({ length: 18 }, (_, i) => (
            <circle
              key={i}
              cx={r() * 300}
              cy={r() * 330}
              r={r() * 4 + 1}
              fill="none"
              stroke={p.accent}
              strokeOpacity="0.6"
            />
          ))}
          <g transform={`translate(${50 + r() * 40} ${70 + r() * 40})`}>
            <path d="M0 20 C 0 0, 40 0, 40 20 Z" fill={p.accent2} opacity="0.75" />
            {[4, 12, 20, 28, 36].map((x) => (
              <path
                key={x}
                d={`M${x} 20 q 4 14 0 28 q -4 14 0 28`}
                stroke={p.accent2}
                strokeOpacity="0.6"
                fill="none"
              />
            ))}
          </g>
          <path
            d="M0 370 C 40 330, 60 380, 90 350 C 120 320, 140 380, 180 360 C 220 340, 250 380, 300 350 L 300 400 L 0 400 Z"
            fill="#082a33"
          />
        </g>
      );
    case "floral-fantasy":
      return (
        <g>
          {Array.from({ length: 7 }, (_, i) => {
            const cx = r() * 300;
            const cy = r() * 260 + (i % 2 ? 260 : 40);
            const size = r() * 18 + 16;
            return (
              <g key={i} transform={`translate(${cx} ${cy})`} opacity="0.9">
                {Array.from({ length: 6 }, (_, k) => (
                  <ellipse
                    key={k}
                    cx="0"
                    cy={-size}
                    rx={size * 0.55}
                    ry={size}
                    fill={i % 2 ? p.accent : "#f39ab8"}
                    transform={`rotate(${k * 60})`}
                    opacity="0.75"
                  />
                ))}
                <circle r={size * 0.45} fill={p.accent2} />
              </g>
            );
          })}
          <g transform={`translate(${200 + r() * 40} ${80 + r() * 50})`}>
            <path
              d="M0 0 C -14 -16, -24 4, 0 6 C 24 4, 14 -16, 0 0 Z"
              fill={p.accent2}
              opacity="0.9"
            />
          </g>
        </g>
      );
    case "dreamscape":
    default:
      return (
        <g>
          <circle cx={200 + r() * 40} cy={80 + r() * 30} r="44" fill={p.accent} opacity="0.92" />
          <circle cx={190 + r() * 40} cy={75 + r() * 30} r="44" fill={p.sky[0]} opacity="0.25" />
          {Array.from({ length: 4 }, (_, i) => (
            <ellipse
              key={i}
              cx={r() * 300}
              cy={60 + r() * 160}
              rx={40 + r() * 40}
              ry={10 + r() * 8}
              fill="#fff"
              opacity="0.22"
            />
          ))}
          <g transform={`translate(${30 + r() * 30} ${120 + r() * 40})`}>
            <path
              d="M0 0 L 60 0 C 50 20, 40 40, 30 50 C 20 40, 10 20, 0 0 Z"
              fill={p.petFill}
              opacity="0.7"
            />
            <rect x="22" y="-18" width="14" height="18" fill={p.accent2} opacity="0.8" />
          </g>
          {[0, 1, 2, 3, 4].map((k) => (
            <rect
              key={k}
              x={230 + k * 10}
              y={240 - k * 14}
              width="16"
              height="6"
              fill={p.accent2}
              opacity={0.35 + k * 0.1}
            />
          ))}
        </g>
      );
  }
}

interface DreamArtProps {
  seed: string;
  variant?: "art" | "photo";
  /** Hide the small "Sample" label (e.g. inside tiny thumbnails). */
  hideLabel?: boolean;
  className?: string;
  title?: string;
}

export function DreamArt({ seed, variant = "art", hideLabel, className, title }: DreamArtProps) {
  const { style, pet, h } = parseSeed(seed);
  const p = PALETTES[style];
  const id = `da${h.toString(36)}${variant === "photo" ? "p" : "a"}`;

  if (variant === "photo") {
    const tone = h % 3 === 0 ? "#6b4f3a" : h % 3 === 1 ? "#3a3330" : "#a78a6a";
    return (
      <ArtFrameBox label={!hideLabel}>
        <svg
          viewBox="0 0 300 400"
          preserveAspectRatio="xMidYMid slice"
          className={cn("block h-full w-full", className)}
          role="img"
          aria-label={title ?? `Sample photo of a ${pet}`}
        >
          <defs>
            <linearGradient id={`${id}-room`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d9d2c6" />
              <stop offset="0.68" stopColor="#c4b9a8" />
              <stop offset="0.69" stopColor="#9c8a74" />
              <stop offset="1" stopColor="#7d6b57" />
            </linearGradient>
            <filter id={`${id}-glow`}>
              <feGaussianBlur stdDeviation="0.6" />
            </filter>
          </defs>
          <rect width="300" height="400" fill={`url(#${id}-room)`} />
          <rect x="200" y="40" width="70" height="120" fill="#efe9de" opacity="0.7" />
          <PetShape pet={pet} fill={tone} rim={tone} id={id} />
        </svg>
      </ArtFrameBox>
    );
  }

  return (
    <ArtFrameBox label={!hideLabel}>
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className={cn("block h-full w-full", className)}
        role="img"
        aria-label={title ?? `Sample ${style.replace("-", " ")} artwork of a ${pet}`}
      >
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky[0]} />
            <stop offset="0.6" stopColor={p.sky[1]} />
            <stop offset="1" stopColor={p.sky[2]} />
          </linearGradient>
          <radialGradient id={`${id}-orb`} cx="0.35" cy="0.35">
            <stop offset="0" stopColor={p.accent} />
            <stop offset="1" stopColor={p.accent2} />
          </radialGradient>
          <radialGradient id={`${id}-velvet`} cx="0.5" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#3b2230" />
            <stop offset="1" stopColor="#0a0608" />
          </radialGradient>
          <radialGradient id={`${id}-halo`} cx="0.5" cy="0.62" r="0.45">
            <stop offset="0" stopColor={p.rim} stopOpacity="0.35" />
            <stop offset="1" stopColor={p.rim} stopOpacity="0" />
          </radialGradient>
          <filter id={`${id}-blur`}>
            <feGaussianBlur stdDeviation="18" />
          </filter>
          <filter id={`${id}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b" />
            <feFlood floodColor={p.rim} floodOpacity="0.35" />
            <feComposite in2="b" operator="in" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width="300" height="400" fill={`url(#${id}-sky)`} />
        <Scenery style={style} p={p} seed={h} id={id} />
        <rect width="300" height="400" fill={`url(#${id}-halo)`} />
        <PetShape pet={pet} fill={p.petFill} rim={p.rim} id={id} />
      </svg>
    </ArtFrameBox>
  );
}

function ArtFrameBox({ label, children }: { label: boolean; children: React.ReactNode }) {
  return (
    <div className="relative h-full w-full">
      {children}
      {label && <SampleLabel />}
    </div>
  );
}

function SampleLabel() {
  return (
    <span className="pointer-events-none absolute bottom-2 left-2 rounded-pill bg-black/45 px-2 py-0.5 text-[9px] font-medium tracking-[0.15em] text-white/85">
      SAMPLE
    </span>
  );
}
