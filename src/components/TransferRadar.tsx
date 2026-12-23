"use client";

import { ArrowRight, Search } from "lucide-react";
import { useState } from "react";
import { SPORT_FILTERS } from "@/data/sports";
import { TRANSFERS } from "@/data/transfers";
import type { SportFilter, TransferItem } from "@/lib/types";
import { SportBadge } from "./SportBadge";

type TransferStatusFilter = "tumu" | TransferItem["status"];

const STATUS_META: Record<
  TransferItem["status"],
  { label: string; badgeClass: string }
> = {
  soylenti: {
    label: "Söylenti",
    badgeClass: "bg-amber-500/15 text-amber-500 border border-amber-500/30",
  },
  gorusme: {
    label: "Görüşme",
    badgeClass:
      "bg-[var(--secondary-soft)] text-[var(--secondary)] border border-[var(--secondary)]/30",
  },
  resmi: {
    label: "Resmi",
    badgeClass:
      "bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/30",
  },
};

export function TransferRadar({
  items = TRANSFERS,
}: {
  items?: TransferItem[];
}) {
  const [sport, setSport] = useState<SportFilter>("tumu");
  const [status, setStatus] = useState<TransferStatusFilter>("tumu");
  const [query, setQuery] = useState("");

  const filtered = items.filter((item) => {
    const okSport = sport === "tumu" ? true : item.sport === sport;
    const okStatus = status === "tumu" ? true : item.status === status;
    const q = query.trim().toLowerCase();
    const okQuery =
      !q ||
      item.player.toLowerCase().includes(q) ||
      item.toClub.toLowerCase().includes(q) ||
      item.fromClub.toLowerCase().includes(q) ||
      item.position.toLowerCase().includes(q);
    return okSport && okStatus && okQuery;
  });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="surface-card flex flex-col gap-4 rounded-2xl p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {SPORT_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSport(f.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                sport === f.id
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : "bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-1">
            {(
              [
                { id: "tumu", label: "Tümü" },
                { id: "soylenti", label: "Söylenti" },
                { id: "gorusme", label: "Görüşme" },
                { id: "resmi", label: "Resmi" },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatus(st.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  status === st.id
                    ? "bg-[var(--surface)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Takım veya mevki ara..."
              className="w-full sm:w-56 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] py-2 pl-9 pr-3 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-[var(--text-secondary)]">
            Aramana uygun transfer kartı bulunamadı.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const st = STATUS_META[item.status];
            return (
              <article
                key={item.id}
                className="surface-card flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--secondary)]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <SportBadge sport={item.sport} compact />
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${st.badgeClass}`}
                  >
                    {st.label}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                  {item.player}
                </h3>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {item.position} · {item.age} yaş
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-xs">
                  <span className="truncate font-semibold text-[var(--text-secondary)]">
                    {item.fromClub}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                  <span className="truncate font-bold text-[var(--text-primary)]">
                    {item.toClub}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.note}
                </p>

                <div className="mt-auto pt-4">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-[var(--text-muted)]">
                      Güvenilirlik Endeksi
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                      %{item.reliability}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.reliability}%`,
                        background:
                          item.status === "resmi"
                            ? "var(--primary)"
                            : "linear-gradient(90deg, var(--accent-blue), var(--secondary), var(--primary))",
                      }}
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--text-secondary)]">
                      {item.fee}
                    </span>
                    <span>{item.updatedAt}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
