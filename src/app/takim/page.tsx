import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, MapPin, Shield } from "lucide-react";
import { SportBadge } from "@/components/SportBadge";
import { SPORT_META } from "@/data/sports";
import { getLiveTeams } from "@/lib/teams";
import type { Sport } from "@/lib/types";

export const metadata: Metadata = {
  title: "Takımlar",
  description:
    "Futbol, basketbol ve voleybol kulüp sayfaları — puan durumu, fikstür, kadro ve haber tek yerde.",
  alternates: { canonical: "/takim" },
};

const SPORT_GROUPS: Sport[] = ["futbol", "basketbol", "voleybol"];

async function LiveTeamsDirectory() {
  const teams = await getLiveTeams();

  return (
    <div className="space-y-10">
      {SPORT_GROUPS.map((sport) => {
        const groupTeams = teams.filter((t) => t.sport === sport);
        if (groupTeams.length === 0) return null;

        return (
          <section key={sport}>
            <div className="mb-4 flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: SPORT_META[sport].colorVar }}
              />
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                {SPORT_META[sport].label} ({groupTeams.length})
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {groupTeams.map((team) => (
                <Link
                  key={team.slug}
                  href={`/takim/${team.slug}`}
                  className="group surface-card flex flex-col rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--primary)]/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    {team.logoUrl ? (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--border)] bg-white/90 p-2 shadow-sm">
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
                    <SportBadge sport={team.sport} compact />
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">
                    {team.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                    {team.league}
                    {team.coach ? ` · T.D. ${team.coach}` : ""}
                  </p>
                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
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
          </section>
        );
      })}
    </div>
  );
}

export default function TeamsDirectoryPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <Shield className="h-3.5 w-3.5" />
          <span>Takım Merkezleri</span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Tüm <span className="brand-gradient-text">Takımlar</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          İstediğin takımın sayfasına girip maçlarını, puan durumu sırasını,
          teknik direktörünü, kadrosunu ve transfer gündemini tek ekranda takip
          et.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
            Takımlar yükleniyor...
          </div>
        }
      >
        <LiveTeamsDirectory />
      </Suspense>
    </div>
  );
}
