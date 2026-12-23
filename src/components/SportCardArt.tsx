import type { Sport } from "@/lib/types";

interface SportCardArtProps {
  sport: Sport;
  label: string;
  size?: "sm" | "md" | "lg";
}

export function SportCardArt({ sport, label, size = "md" }: SportCardArtProps) {
  const heightClass =
    size === "lg" ? "h-64 sm:h-72" : size === "sm" ? "h-28" : "h-44";

  const bgGradient =
    sport === "futbol"
      ? "linear-gradient(135deg, #072208 0%, #0A2E14 48%, #050D17 100%)"
      : sport === "basketbol"
        ? "linear-gradient(135deg, #2B1206 0%, #3E1D08 46%, #0C101B 100%)"
        : "linear-gradient(135deg, #042533 0%, #073347 48%, #071033 100%)";

  const strokeColor =
    sport === "futbol"
      ? "#54F514"
      : sport === "basketbol"
        ? "#FF9838"
        : "#00D4FF";

  return (
    <div
      className={`relative w-full overflow-hidden ${heightClass}`}
      style={{ background: bgGradient }}
    >
      {/* Subtle halftone dot layer */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: `radial-gradient(${strokeColor} 1px, transparent 1px)`,
          backgroundSize: "14px 14px",
        }}
      />

      {/* Sport-specific tactical court / pitch geometry */}
      <svg
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-35 transition-transform duration-500 group-hover:scale-105"
        aria-hidden="true"
      >
        {sport === "futbol" && (
          <g fill="none" stroke={strokeColor} strokeWidth="2">
            <rect x="24" y="18" width="352" height="184" rx="6" />
            <line x1="200" y1="18" x2="200" y2="202" />
            <circle cx="200" cy="110" r="40" />
            <circle cx="200" cy="110" r="3" fill={strokeColor} />
            <rect x="24" y="62" width="54" height="96" />
            <rect x="322" y="62" width="54" height="96" />
            <path d="M 78 86 A 28 28 0 0 1 78 134" />
            <path d="M 322 86 A 28 28 0 0 0 322 134" />
            <path
              d="M 110 155 Q 200 65 295 85"
              strokeDasharray="6 6"
              strokeWidth="2.5"
            />
          </g>
        )}

        {sport === "basketbol" && (
          <g fill="none" stroke={strokeColor} strokeWidth="2">
            <rect x="24" y="18" width="352" height="184" rx="6" />
            <line x1="200" y1="18" x2="200" y2="202" />
            <circle cx="200" cy="110" r="34" />
            <path d="M 24 44 L 84 44 A 74 74 0 0 1 84 176 L 24 176" />
            <path d="M 376 44 L 316 44 A 74 74 0 0 0 316 176 L 376 176" />
            <rect x="24" y="78" width="68" height="64" />
            <rect x="308" y="78" width="68" height="64" />
            <circle cx="92" cy="110" r="24" strokeDasharray="5 5" />
            <circle cx="308" cy="110" r="24" strokeDasharray="5 5" />
          </g>
        )}

        {sport === "voleybol" && (
          <g fill="none" stroke={strokeColor} strokeWidth="2">
            <rect x="30" y="24" width="340" height="172" rx="6" />
            <line x1="200" y1="16" x2="200" y2="204" strokeWidth="3.5" />
            <line x1="142" y1="24" x2="142" y2="196" strokeDasharray="6 6" />
            <line x1="258" y1="24" x2="258" y2="196" strokeDasharray="6 6" />
            <circle cx="300" cy="70" r="28" opacity="0.7" />
            <circle cx="300" cy="70" r="18" opacity="0.45" />
            <path d="M 96 150 Q 200 32 300 70" strokeWidth="2.5" strokeDasharray="5 5" />
          </g>
        )}
      </svg>

      {/* Bottom dark fade for crisp badge legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

      {/* Radial accent glow */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full blur-3xl opacity-35"
        style={{ backgroundColor: strokeColor }}
      />

      {/* Editorial water-stamp label */}
      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
        <span
          className="font-display text-xs font-extrabold uppercase tracking-[0.2em] px-2.5 py-0.5 rounded bg-black/55 backdrop-blur-sm border border-white/15"
          style={{ color: strokeColor }}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
