"use client";

import { Target } from "lucide-react";
import { useState } from "react";
import type { ScorersGroup } from "@/lib/scorers";

export function ScorersWidget({ groups }: { groups: ScorersGroup[] }) {
  const [activeLeague, setActiveLeague] = useState(groups[0]?.league ?? "");

  if (groups.length === 0) return null;

  const current =
    groups.find((g) => g.league === activeLeague) ?? groups[0];

  return (
    <section className="surface-card overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
            <Target className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              Gol Krallığı
            </h2>
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              football-data.org · Canlı Oyuncu İstatistikleri
            </p>
          </div>
        </div>

        <div className="inline-flex flex-wrap gap-1.5">
          {groups.map((grp) => (
            <button
              key={grp.league}
              type="button"
              onClick={() => setActiveLeague(grp.league)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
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
              <th className="py-2.5 pl-5 pr-2">#</th>
              <th className="py-2.5 px-2">Oyuncu</th>
              <th className="py-2.5 px-2">Takım</th>
              <th className="py-2.5 px-2 text-center">Maç</th>
              <th className="py-2.5 px-2 text-center">Asist</th>
              <th className="py-2.5 px-2 text-center">Pen</th>
              <th className="py-2.5 pl-2 pr-5 text-right">Gol</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/70">
            {current.rows.map((row) => (
              <tr
                key={`${current.league}-${row.playerName}-${row.teamShort}`}
                className="transition-colors hover:bg-[var(--surface-elevated)]/70"
              >
                <td className="py-2.5 pl-5 pr-2 font-mono font-bold tabular-nums">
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
                <td className="py-2.5 px-2 font-bold text-[var(--text-primary)] whitespace-nowrap">
                  {row.playerName}
                </td>
                <td className="py-2.5 px-2 text-[var(--text-secondary)] whitespace-nowrap">
                  {row.teamName}
                </td>
                <td className="py-2.5 px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                  {row.playedMatches ?? "-"}
                </td>
                <td className="py-2.5 px-2 text-center font-mono tabular-nums text-[var(--text-secondary)]">
                  {row.assists ?? "-"}
                </td>
                <td className="py-2.5 px-2 text-center font-mono tabular-nums text-[var(--text-muted)]">
                  {row.penalties ?? "-"}
                </td>
                <td className="py-2.5 pl-2 pr-5 text-right font-mono text-sm font-extrabold tabular-nums text-[var(--primary)]">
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
