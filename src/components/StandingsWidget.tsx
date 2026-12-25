"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { STANDINGS_BY_SPORT } from "@/data/matches";
import { SPORT_META } from "@/data/sports";
import type { LiveStandingsGroup } from "@/lib/standings";

interface StandingsWidgetProps {
  compact?: boolean;
  liveGroups?: LiveStandingsGroup[];
}

const DEFAULT_GROUPS: LiveStandingsGroup[] = [
  {
    id: "super-lig",
    label: "Süper Lig",
    sport: "futbol",
    league: STANDINGS_BY_SPORT.futbol.league,
    hasDraw: true,
    isLive: false,
    rows: STANDINGS_BY_SPORT.futbol.rows,
  },
  {
    id: "basketbol",
    label: "Basketbol",
    sport: "basketbol",
    league: STANDINGS_BY_SPORT.basketbol.league,
    hasDraw: false,
    isLive: false,
    rows: STANDINGS_BY_SPORT.basketbol.rows,
  },
  {
    id: "voleybol",
    label: "Voleybol",
    sport: "voleybol",
    league: STANDINGS_BY_SPORT.voleybol.league,
    hasDraw: false,
    isLive: false,
    rows: STANDINGS_BY_SPORT.voleybol.rows,
  },
];

export function StandingsWidget({
  compact = true,
  liveGroups,
}: StandingsWidgetProps) {
  const groups = liveGroups && liveGroups.length > 0 ? liveGroups : DEFAULT_GROUPS;
  const [activeId, setActiveId] = useState(groups[0].id);

  const table = groups.find((g) => g.id === activeId) ?? groups[0];
  const rows = compact ? table.rows.slice(0, 5) : table.rows;

  return (
    <section className="surface-card overflow-hidden rounded-2xl">
      <div className="border-b border-[var(--border)] px-5 pt-4 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
              Puan Durumu
            </h2>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
              <span>{table.league}</span>
              {table.isLive ? (
                <span className="rounded-full bg-[var(--primary-soft)] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[var(--primary)]">
                  CANLI
                </span>
              ) : (
                <span>· Örnek</span>
              )}
            </p>
          </div>
          {compact && (
            <Link
              href="/maclar"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              <span>Tümü</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <div
          className={`mt-3 gap-1.5 ${
            compact && groups.length > 3 ? "grid grid-cols-2" : "flex flex-wrap"
          }`}
          role="tablist"
          aria-label="Lig seçimi"
        >
          {groups.map((grp) => {
            const isActive = table.id === grp.id;
            const meta = SPORT_META[grp.sport];
            return (
              <button
                key={grp.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(grp.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  compact && groups.length > 3 ? "w-full" : "flex-1 min-w-[90px]"
                } ${
                  isActive
                    ? "bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]"
                    : "text-[var(--text-muted)] border border-transparent hover:text-[var(--text-secondary)]"
                }`}
              >
                <span className="inline-flex items-center justify-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: meta.colorVar }}
                  />
                  {grp.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="py-2 md:py-2.5 pl-3.5 md:pl-4 pr-1.5 md:pr-2">#</th>
              <th className="py-2 md:py-2.5 px-1.5 md:px-2">Takım</th>
              <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">O</th>
              <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">G</th>
              {table.hasDraw && <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">B</th>}
              <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">M</th>
              {!compact && <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">Av</th>}
              {!compact && <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">Form</th>}
              <th className="py-2 md:py-2.5 pl-1.5 md:pl-2 pr-3.5 md:pr-4 text-right">P</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/70">
            {rows.map((row) => (
              <tr
                key={`${table.id}-${row.short}`}
                className="transition-colors hover:bg-[var(--surface-elevated)]/70"
              >
                <td className="py-2 md:py-2.5 pl-3.5 md:pl-4 pr-1.5 md:pr-2 font-mono font-bold tabular-nums">
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded text-[11px]"
                    style={{
                      backgroundColor:
                        row.rank <= 2
                          ? SPORT_META[table.sport].bgVar
                          : "transparent",
                      color:
                        row.rank <= 2
                          ? SPORT_META[table.sport].colorVar
                          : "var(--text-secondary)",
                    }}
                  >
                    {row.rank}
                  </span>
                </td>
                <td className="py-2 md:py-2.5 px-1.5 md:px-2 font-semibold text-[var(--text-primary)] whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5 md:gap-2">
                    {row.logoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={row.logoUrl}
                        alt={row.team}
                        className="h-4 w-4 md:h-5 md:w-5 shrink-0 object-contain"
                        loading="lazy"
                      />
                    )}
                    <span>{compact ? row.short : row.team}</span>
                    {compact && (
                      <span className="hidden xl:inline font-normal text-[var(--text-muted)]">
                        {row.team}
                      </span>
                    )}
                  </span>
                </td>
                <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                  {row.played}
                </td>
                <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                  {row.won}
                </td>
                {table.hasDraw && (
                  <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                    {row.drawn ?? 0}
                  </td>
                )}
                <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                  {row.lost}
                </td>
                {!compact && (
                  <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                    {row.diff}
                  </td>
                )}
                {!compact && (
                  <td className="py-2 md:py-2.5 px-1.5 md:px-2">
                    <div className="flex items-center justify-center gap-1">
                      {row.form.map((res, i) => (
                        <span
                          key={`${row.short}-${i}`}
                          className={`inline-flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold ${
                            res === "G"
                              ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                              : res === "B"
                                ? "bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]"
                                : "bg-rose-500/15 text-rose-500"
                          }`}
                        >
                          {res}
                        </span>
                      ))}
                    </div>
                  </td>
                )}
                <td className="py-2 md:py-2.5 pl-1.5 md:pl-2 pr-3.5 md:pr-4 text-right font-mono text-sm font-bold tabular-nums text-[var(--text-primary)]">
                  {row.points}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
