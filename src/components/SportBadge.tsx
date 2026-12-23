import { SPORT_META } from "@/data/sports";
import type { Sport } from "@/lib/types";

interface SportBadgeProps {
  sport: Sport;
  compact?: boolean;
  inverted?: boolean;
}

export function SportBadge({ sport, compact = false, inverted = false }: SportBadgeProps) {
  const meta = SPORT_META[sport];

  if (inverted) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider bg-black/55 backdrop-blur-sm text-white border border-white/20"
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{
            backgroundColor:
              sport === "futbol"
                ? "#54F514"
                : sport === "basketbol"
                  ? "#FF9838"
                  : "#00D4FF",
          }}
        />
        {compact ? meta.shortLabel : meta.label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${meta.bgClass} ${meta.textClass} ${meta.ringClass}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.colorVar }}
      />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}
