"use client";

import Link from "next/link";
import { ChevronRight, Target } from "lucide-react";
import { useState } from "react";
import type { ScorersGroup } from "@/lib/scorers";

export function ScorersWidget({
  groups,
  compact = false,
}: {
  groups: ScorersGroup[];
  compact?: boolean;
}) {
  const [activeLeague, setActiveLeague] = useState(groups[0]?.league ?? "");

  if (groups.length === 0) return null;

  const current =
    groups.find((g) => g.league === activeLeague) ?? groups[0];
  const rows = compact ? current.rows.slice(0, 5) : current.rows;

  return (
    <section className="surface-card overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                Gol Krallığı
              </h2>
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {current.league} · Canlı
              </p>
            </div>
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

        <div className="flex flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap gap-1.5">
          {groups.map((grp) => (
            <button
              key={grp.league}
              type="button"
              onClick={() => setActiveLeague(grp.league)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                current.league === grp.league
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : "border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {grp.league}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--surface-elevated)]/60 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="py-2 md:py-2.5 pl-3.5 md:pl-4 pr-1.5 md:pr-2">#</th>
              <th className="py-2 md:py-2.5 px-1.5 md:px-2">Oyuncu</th>
              {!compact && <th className="py-2 md:py-2.5 px-1.5 md:px-2">Takım</th>}
              {!compact && <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">Maç</th>}
              {!compact && <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">Asist</th>}
              {!compact && <th className="py-2 md:py-2.5 px-1.5 md:px-2 text-center">Pen</th>}
              <th className="py-2 md:py-2.5 pl-1.5 md:pl-2 pr-3.5 md:pr-4 text-right">Gol</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/70">
            {rows.map((row) => (
              <tr
                key={`${current.league}-${row.playerName}-${row.teamShort}`}
                className="transition-colors hover:bg-[var(--surface-elevated)]/70"
              >
                <td className="py-2 md:py-2.5 pl-3.5 md:pl-4 pr-1.5 md:pr-2 font-mono font-bold tabular-nums">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] ${
                      row.rank === 1
                        ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {row.rank}
                  </span>
                </td>
                <td className="py-2 md:py-2.5 px-1.5 md:px-2 font-bold text-[var(--text-primary)] whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5 md:gap-2">
                    {row.teamLogoUrl && compact && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={row.teamLogoUrl}
                        alt={row.teamName}
                        className="h-4 w-4 shrink-0 object-contain"
                        loading="lazy"
                      />
                    )}
                    <span>{row.playerName}</span>
                    {compact && (
                      <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                        {row.teamShort}
                      </span>
                    )}
                  </span>
                </td>
                {!compact && (
                  <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-[var(--text-secondary)] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 md:gap-2">
                      {row.teamLogoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={row.teamLogoUrl}
                          alt={row.teamName}
                          className="h-4 w-4 shrink-0 object-contain"
                          loading="lazy"
                        />
                      )}
                      <span>{row.teamName}</span>
                    </span>
                  </td>
                )}
                {!compact && (
                  <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                    {row.playedMatches ?? "-"}
                  </td>
                )}
                {!compact && (
                  <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                    {row.assists ?? "-"}
                  </td>
                )}
                {!compact && (
                  <td className="py-2 md:py-2.5 px-1.5 md:px-2 text-center font-mono tabular-nums text-[var(--text-muted)]">
                    {row.penalties ?? "-"}
                  </td>
                )}
                <td className="py-2 md:py-2.5 pl-1.5 md:pl-2 pr-3.5 md:pr-4 text-right font-mono text-sm font-extrabold tabular-nums text-[var(--primary)]">
                  {row.goals}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
