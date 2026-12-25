import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  CalendarDays,
  MapPin,
  Trophy,
  Users,
} from "lucide-react";
import { NewsCard } from "@/components/NewsCard";
import { SportBadge } from "@/components/SportBadge";
import { TeamFavoriteButton } from "@/components/TeamFavoriteButton";
import { TEAMS } from "@/data/teams";
import { getPublishedArticles } from "@/lib/articles";
import { getLiveMatches } from "@/lib/matches";
import { getLiveStandings } from "@/lib/standings";
import { getLiveTeamBySlug } from "@/lib/teams";
import { getLiveTransfers } from "@/lib/transfers";

export const instant = false;

export function generateStaticParams() {
  return TEAMS.map((team) => ({ slug: team.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const team = await getLiveTeamBySlug(slug);
  if (!team) return { title: "Takım bulunamadı" };
  return {
    title: `${team.name} Haberleri, Maçlar & Kadro`,
    description: team.tagline,
    alternates: { canonical: `/takim/${team.slug}` },
  };
}

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [team, allMatches, standingsGroups, allTransfers, { articles }] =
    await Promise.all([
      getLiveTeamBySlug(slug),
      getLiveMatches(),
      getLiveStandings(),
      getLiveTransfers(),
      getPublishedArticles(),
    ]);

  if (!team) notFound();

  const teamMatches = allMatches.filter((m) => {
    const home = m.homeTeam.toLowerCase();
    const away = m.awayTeam.toLowerCase();
    return (
      m.homeShort === team.short ||
      m.awayShort === team.short ||
      home.includes(team.name.toLowerCase()) ||
      away.includes(team.name.toLowerCase())
    );
  });

  const standingRow = standingsGroups
    .filter((g) => g.sport === team.sport)
    .flatMap((g) => g.rows)
    .find(
      (row) =>
        row.short === team.short ||
        row.team.toLowerCase().includes(team.name.toLowerCase())
    );

  const teamTransfers = allTransfers.filter((tr) =>
    tr.toClub.toLowerCase().includes(team.name.toLowerCase())
  );

  const relatedNews = articles
    .filter((a) => a.sport === team.sport)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        href="/takim"
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Tüm Takımlar</span>
      </Link>

      {/* Club Hero */}
      <section
        className="relative mt-5 overflow-hidden rounded-3xl border border-[var(--border)] p-6 text-white sm:p-10"
        style={{
          background: `linear-gradient(125deg, ${team.secondaryColor} 0%, #05080D 58%, ${team.primaryColor}33 100%)`,
        }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full blur-3xl opacity-35"
          style={{ backgroundColor: team.primaryColor }}
        />
        <div className="halftone-dots pointer-events-none absolute inset-0 opacity-20" />

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            {team.logoUrl ? (
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border border-white/25 bg-white/95 p-2.5 shadow-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={team.logoUrl}
                  alt={team.name}
                  className="h-full w-full object-contain"
                />
              </span>
            ) : (
              <span
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border-2 border-white/25 font-display text-3xl font-extrabold uppercase text-white shadow-xl"
                style={{
                  background: `linear-gradient(135deg, ${team.primaryColor}, ${team.secondaryColor})`,
                  textShadow: "0 2px 10px rgba(0,0,0,0.85)",
                }}
              >
                {team.short}
              </span>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <SportBadge sport={team.sport} inverted />
                <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white/90">
                  {team.league}
                </span>
              </div>

              <h1 className="mt-2 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
                {team.name}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-slate-200">
                {team.tagline}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {team.stadium}
                </span>
                {team.coach && (
                  <>
                    <span>·</span>
                    <span>Teknik Direktör: {team.coach}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <TeamFavoriteButton slug={team.slug} />
        </div>

        {/* Snapshot Metrics */}
        {standingRow && (
          <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/15 bg-black/45 p-4 backdrop-blur-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Lig Sırası
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold text-[#54F514]">
                #{standingRow.rank}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/45 p-4 backdrop-blur-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Puan
              </p>
              <p className="mt-1 font-mono text-3xl font-extrabold text-white">
                {standingRow.points}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/45 p-4 backdrop-blur-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                G / M
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-white">
                {standingRow.won} / {standingRow.lost}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/45 p-4 backdrop-blur-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Averaj / Set
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold text-[#00D4FF]">
                {standingRow.diff}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Matches + Transfers */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section className="surface-card rounded-2xl p-5 lg:col-span-7">
          <h2 className="inline-flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            <CalendarDays className="h-5 w-5 text-[var(--primary)]" />
            <span>Maçlar</span>
          </h2>

          {teamMatches.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              Bu takım için henüz kayıtlı maç bulunmuyor.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {teamMatches.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4"
                >
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {m.league} · {m.venue}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
                      {m.homeTeam} vs {m.awayTeam}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-lg font-extrabold tabular-nums text-[var(--text-primary)]">
                      {m.homeScore !== null && m.awayScore !== null
                        ? `${m.homeScore} : ${m.awayScore}`
                        : m.timeLabel}
                    </p>
                    <span
                      className={`text-[10px] font-bold uppercase ${
                        m.status === "live"
                          ? "text-[var(--badge-live)]"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      {m.status === "live"
                        ? `CANLI ${m.timeLabel}`
                        : m.status === "finished"
                          ? "Maç Sonu"
                          : "Yaklaşan"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              <ArrowLeftRight className="h-5 w-5 text-[var(--secondary)]" />
              <span>Transfer Radarı</span>
            </h2>
            <Link
              href="/transfer"
              className="text-xs font-semibold text-[var(--secondary)] hover:underline"
            >
              Tümü →
            </Link>
          </div>

          {teamTransfers.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-muted)]">
              Bu takım için aktif transfer kaydı görünmüyor.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {teamTransfers.map((tr) => (
                <div
                  key={tr.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      {tr.player}
                    </p>
                    <span className="font-mono text-xs font-bold text-[var(--primary)]">
                      %{tr.reliability}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {tr.position} · {tr.fromClub} → {tr.toClub}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                    {tr.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Live Squad (from football-data.org ?part=teams) */}
      {team.squad.length > 0 && (
        <section className="mt-8 surface-card rounded-2xl p-6">
          <h2 className="inline-flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            <Users className="h-5 w-5 text-[var(--primary)]" />
            <span>Kadro ({team.squad.length} Oyuncu)</span>
          </h2>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {team.squad.map((p, idx) => (
              <div
                key={`${p.name}-${idx}`}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3"
              >
                <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                  {p.name}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)] truncate">
                  {p.position || "Oyuncu"}
                  {p.nationality ? ` · ${p.nationality}` : ""}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Team News */}
      <section className="mt-10">
        <h2 className="inline-flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
          <Trophy className="h-5 w-5 text-[var(--accent-gold)]" />
          <span>Branş Gündemi</span>
        </h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {relatedNews.map((article) => (
            <NewsCard key={article.slug} article={article} />
          ))}
        </div>
      </section>
    </div>
  );
}
