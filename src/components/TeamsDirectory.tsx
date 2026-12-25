"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { SPORT_META } from "@/data/sports";
import type { LiveTeamProfile } from "@/lib/teams";
import { SportBadge } from "./SportBadge";

const LEAGUE_ORDER = [
  "Trendyol Süper Lig",
  "Premier Lig",
  "La Liga",
  "Serie A",
  "Bundesliga",
  "Ligue 1",
  "EuroLeague / BSL",
  "Vodafone Sultanlar Ligi",
];

function shortLeagueLabel(league: string): string {
  if (league === "Trendyol Süper Lig") return "Süper Lig";
  if (league === "Vodafone Sultanlar Ligi") return "Sultanlar Ligi";
  if (league === "EuroLeague / BSL") return "Basketbol";
  return league;
}

export function TeamsDirectory({ teams }: { teams: LiveTeamProfile[] }) {
  const leagues = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of teams) {
      counts.set(t.league, (counts.get(t.league) ?? 0) + 1);
    }
    const keys = Array.from(counts.keys()).sort((a, b) => {
      const ia = LEAGUE_ORDER.indexOf(a);
      const ib = LEAGUE_ORDER.indexOf(b);
      if (ia === -1 && ib === -1) return a.localeCompare(b, "tr");
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    return keys.map((league) => ({
      league,
      label: shortLeagueLabel(league),
      count: counts.get(league) ?? 0,
    }));
  }, [teams]);

  const [activeLeague, setActiveLeague] = useState<string>(
    leagues[0]?.league ?? "tumu"
  );
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teams.filter((t) => {
      const okLeague =
        activeLeague === "tumu" ? true : t.league === activeLeague;
      if (!okLeague) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.short.toLowerCase().includes(q) ||
        t.league.toLowerCase().includes(q) ||
        (t.coach?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [teams, activeLeague, query]);

  return (
    <div className="space-y-6">
      {/* League Tabs + Search */}
      <div className="flex flex-col gap-3">
        <div
          className="flex flex-nowrap overflow-x-auto no-scrollbar md:flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5"
          role="tablist"
          aria-label="Lig seçimi"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeLeague === "tumu"}
            onClick={() => setActiveLeague("tumu")}
            className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeLeague === "tumu"
                ? "bg-[var(--primary)] text-[var(--on-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
            }`}
          >
            Tümü ({teams.length})
          </button>
          {leagues.map((lg) => (
            <button
              key={lg.league}
              type="button"
              role="tab"
              aria-selected={activeLeague === lg.league}
              onClick={() => setActiveLeague(lg.league)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeLeague === lg.league
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
              }`}
            >
              {lg.label} ({lg.count})
            </button>
          ))}
        </div>

        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Takım veya teknik direktör ara..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Team Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          Bu filtreyle eşleşen takım bulunamadı.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((team) => (
            <Link
              key={team.slug}
              href={`/takim/${team.slug}`}
              className="group surface-card flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--primary)]/50"
            >
              <div className="flex items-start justify-between gap-3">
                {team.logoUrl ? (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-white/95 p-2 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={team.logoUrl}
                      alt={team.name}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  </span>
                ) : (
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold uppercase text-white shadow-md"
                    style={{
                      background: `linear-gradient(135deg, ${team.primaryColor}, ${team.secondaryColor})`,
                      textShadow: "0 1px 6px rgba(0,0,0,0.8)",
                    }}
                  >
                    {team.short}
                  </span>
                )}
                <div className="flex flex-col items-end gap-1.5">
                  <SportBadge sport={team.sport} compact />
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: SPORT_META[team.sport].colorVar }}
                    />
                    {shortLeagueLabel(team.league)}
                  </span>
                </div>
              </div>

              <h2 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">
                {team.name}
              </h2>
              {team.coach && (
                <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                  T.D. {team.coach}
                </p>
              )}
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {team.tagline}
              </p>

              <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)] truncate">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{team.stadium}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-bold text-[var(--primary)]">
                  Sayfa <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
