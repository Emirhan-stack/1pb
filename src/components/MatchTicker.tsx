import Link from "next/link";
import { getLiveMatches } from "@/lib/matches";
import { SPORT_META } from "@/data/sports";

export async function MatchTicker() {
  const matches = await getLiveMatches();
  if (matches.length === 0) return null;

  const items =
    matches.length < 6
      ? [...matches, ...matches, ...matches, ...matches]
      : [...matches, ...matches];

  const durationSec = Math.max(85, items.length * 3.8);

  return (
    <div className="border-b border-[var(--border)] bg-[var(--bg-deep)] text-xs">
      <div className="mx-auto flex max-w-7xl items-center">
        <Link
          href="/maclar"
          className="shrink-0 inline-flex items-center gap-2 border-r border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 font-display text-sm font-bold uppercase tracking-wider text-[var(--primary)] hover:bg-[var(--surface-elevated)] transition-colors"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--badge-live)] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--badge-live)]" />
          </span>
          <span>SKOR</span>
        </Link>

        <div className="relative flex-1 overflow-hidden py-2">
          <div
            className="animate-ticker flex items-center gap-6 px-4"
            style={{ animationDuration: `${durationSec}s` }}
          >
            {items.map((match, idx) => {
              const sportColor = SPORT_META[match.sport].colorVar;
              return (
                <Link
                  key={`${match.id}-${idx}`}
                  href="/maclar"
                  className="inline-flex shrink-0 items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: sportColor }}
                    title={SPORT_META[match.sport].label}
                  />
                  {match.homeLogoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={match.homeLogoUrl}
                      alt={match.homeTeam}
                      className="h-4 w-4 shrink-0 object-contain"
                      loading="lazy"
                    />
                  )}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {match.homeShort}
                  </span>
                  <span className="rounded bg-[var(--surface)] border border-[var(--border)] px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[var(--text-primary)]">
                    {match.homeScore !== null && match.awayScore !== null
                      ? `${match.homeScore} - ${match.awayScore}`
                      : match.timeLabel}
                  </span>
                  {match.awayLogoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={match.awayLogoUrl}
                      alt={match.awayTeam}
                      className="h-4 w-4 shrink-0 object-contain"
                      loading="lazy"
                    />
                  )}
                  <span className="font-semibold text-[var(--text-primary)]">
                    {match.awayShort}
                  </span>
                  {match.status === "live" && (
                    <span className="font-mono text-[10px] font-bold text-[var(--badge-live)]">
                      {match.timeLabel}
                    </span>
                  )}
                  {match.status === "finished" && (
                    <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                      MS
                    </span>
                  )}
                  <span className="text-[var(--border-strong)]">|</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
