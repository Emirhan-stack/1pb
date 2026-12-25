"use client";

import { MapPin } from "lucide-react";
import { useState } from "react";
import { MATCHES } from "@/data/matches";
import { SPORT_FILTERS } from "@/data/sports";
import type { LiveStandingsGroup } from "@/lib/standings";
import type { MatchItem, SportFilter } from "@/lib/types";
import { SportBadge } from "./SportBadge";
import { StandingsWidget } from "./StandingsWidget";

type StatusFilter = "tumu" | "live" | "upcoming" | "finished";

const STATUS_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: "tumu", label: "Tümü" },
  { id: "live", label: "Canlı" },
  { id: "upcoming", label: "Bugün" },
  { id: "finished", label: "Bitti" },
];

export function MatchesCenter({
  matches = MATCHES,
  standingsGroups,
}: {
  matches?: MatchItem[];
  standingsGroups?: LiveStandingsGroup[];
}) {
  const [sport, setSport] = useState<SportFilter>("tumu");
  const [status, setStatus] = useState<StatusFilter>("tumu");

  const filtered = matches.filter((m) => {
    const okSport = sport === "tumu" ? true : m.sport === sport;
    const okStatus = status === "tumu" ? true : m.status === status;
    return okSport && okStatus;
  });

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:inline-flex sm:flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5">
          {SPORT_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSport(f.id)}
              className={`shrink-0 rounded-xl px-3.5 sm:px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                sport === f.id
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:inline-flex sm:flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatus(opt.id)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                status === opt.id
                  ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]"
                  : "text-[var(--text-muted)] border border-transparent hover:text-[var(--text-primary)]"
              }`}
            >
              {opt.id === "live" && (
                <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[var(--badge-live)] animate-pulse" />
              )}
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Matches Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-[var(--text-secondary)]">
            Bu filtrede gösterilecek örnek maç bulunamadı.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((match) => (
            <article
              key={match.id}
              className="surface-card flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-[var(--primary)]/45"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SportBadge sport={match.sport} compact />
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {match.league}
                  </span>
                </div>

                {match.status === "live" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--badge-live)]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--badge-live)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--badge-live)] animate-pulse" />
                    CANLI · {match.timeLabel}
                  </span>
                ) : match.status === "finished" ? (
                  <span className="rounded-full bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                    Maç Sonu
                  </span>
                ) : (
                  <span className="rounded-full bg-[var(--secondary-soft)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--secondary)]">
                    {match.timeLabel}
                  </span>
                )}
              </div>

              <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-2.5 text-left min-w-0">
                  {match.homeLogoUrl && (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white/95 p-1.5 shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={match.homeLogoUrl}
                        alt={match.homeTeam}
                        className="h-full w-full object-contain"
                        loading="lazy"
                      />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] truncate">
                      {match.homeTeam}
                    </p>
                    <p className="text-xs font-semibold text-[var(--text-muted)]">
                      {match.homeShort}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 sm:px-4 py-2 text-center font-mono text-lg sm:text-xl font-extrabold tabular-nums text-[var(--text-primary)]">
                  {match.homeScore !== null && match.awayScore !== null
                    ? `${match.homeScore} : ${match.awayScore}`
                    : "VS"}
                </div>

                <div className="flex items-center justify-end gap-2.5 text-right min-w-0">
                  <div className="min-w-0">
                    <p className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] truncate">
                      {match.awayTeam}
                    </p>
                    <p className="text-xs font-semibold text-[var(--text-muted)]">
                      {match.awayShort}
                    </p>
                  </div>
                  {match.awayLogoUrl && (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-white/95 p-1.5 shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={match.awayLogoUrl}
                        alt={match.awayTeam}
                        className="h-full w-full object-contain"
                        loading="lazy"
                      />
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {match.venue}
                </span>
                {match.extraInfo && (
                  <span className="font-mono text-[11px]">{match.extraInfo}</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full Standings Table */}
      <div className="pt-2">
        <StandingsWidget compact={false} liveGroups={standingsGroups} />
      </div>
    </div>
  );
}
