import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Grid3x3,
  Scale,
  Search,
  Shield,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { CommunityPoll } from "@/components/CommunityPoll";
import { GamesStatsBar } from "@/components/GamesStatsBar";
import { GAME_MODULES, LEADERBOARD_DEMO } from "@/data/games";
import type { GameModule } from "@/lib/types";

export const metadata: Metadata = {
  title: "1Pas Oyunlar",
  description:
    "Kariyerden Tahmin, 60 Saniye Sprint Quiz, Skor Tahmin Ligi ve İki Takım Grid 3×3 spor oyunları.",
  alternates: { canonical: "/oyunlar" },
};

const ICON_MAP: Record<GameModule["iconKey"], typeof Trophy> = {
  trophy: Trophy,
  search: Search,
  grid: Grid3x3,
  zap: Zap,
  scale: Scale,
  shield: Shield,
};

const STATUS_BADGE: Record<
  GameModule["status"],
  { label: string; className: string }
> = {
  aktif: {
    label: "Yayında",
    className:
      "bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/35",
  },
  tasarim: {
    label: "Tasarlanıyor",
    className:
      "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/35",
  },
  planlandi: {
    label: "Fikir Havuzu",
    className:
      "bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]",
  },
};

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--accent-gold)]/35 bg-[var(--surface)] p-6 sm:p-10">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: "linear-gradient(135deg, #FFD140, #FF7630)" }}
        />
        <div className="halftone-dots pointer-events-none absolute inset-0 opacity-20" />

        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[var(--accent-gold)]/35 bg-black/5 dark:bg-black/60 p-2.5">
              <Image
                src="/brand/logo-1p-gold.png"
                alt="1P Altın Monogram"
                width={72}
                height={56}
                className="h-auto w-14 object-contain drop-shadow-[0_8px_18px_rgba(255,209,64,0.4)]"
                priority
              />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-gold-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-gold)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Tak-Çalıştır Oyun Merkezi</span>
              </div>
              <h1 className="mt-2 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
                <span className="gold-gradient-text">1PAS OYUN ALANI</span>
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                İlk iki oyun canlı! Skorların ve günlük serin tarayıcında kaydedilir;
                Supabase bağlandığında tüm kullanıcıların ortak liderlik tablosuna
                taşınacak.
              </p>
            </div>
          </div>

          <GamesStatsBar />
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Game Modules Grid */}
        <section className="lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              Oyun Modülleri ({GAME_MODULES.length})
            </h2>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {GAME_MODULES.filter((g) => g.status === "aktif").length} oyun hemen
              oynanabilir
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {GAME_MODULES.map((game) => {
              const Icon = ICON_MAP[game.iconKey];
              const badge = STATUS_BADGE[game.status];
              const isLive = game.status === "aktif" && Boolean(game.href);

              const cardContent = (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        isLive
                          ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                          : "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                    {game.title}
                  </h3>
                  <p
                    className={`text-xs font-semibold ${
                      isLive ? "text-[var(--primary)]" : "text-[var(--accent-gold)]"
                    }`}
                  >
                    {game.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {game.description}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 text-[11px] font-semibold text-[var(--text-muted)]">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[var(--surface-elevated)] px-2 py-0.5 text-[var(--text-secondary)]">
                        {game.sportScope}
                      </span>
                      <span>{game.duration}</span>
                    </div>
                    {isLive ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1 text-[11px] font-extrabold uppercase text-[var(--on-primary)]">
                        Oyna <ArrowRight className="h-3 w-3" />
                      </span>
                    ) : (
                      <span className="font-mono font-bold text-[var(--primary)]">
                        +{game.xpReward} XP
                      </span>
                    )}
                  </div>
                </>
              );

              if (isLive && game.href) {
                return (
                  <Link
                    key={game.id}
                    href={game.href}
                    className="surface-card flex flex-col rounded-2xl border-[var(--primary)]/40 p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--primary)]"
                  >
                    {cardContent}
                  </Link>
                );
              }

              return (
                <article
                  key={game.id}
                  className="surface-card flex flex-col rounded-2xl p-5 opacity-90 transition-all hover:border-[var(--accent-gold)]/55"
                >
                  {cardContent}
                </article>
              );
            })}
          </div>
        </section>

        {/* Right Sidebar: Leaderboard + Poll */}
        <aside className="space-y-6 lg:col-span-4">
          <section className="surface-card overflow-hidden rounded-2xl">
            <div className="border-b border-[var(--border)] px-5 py-4">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[var(--accent-gold)]" />
                <h2 className="font-display text-xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                  Altın Sıralama
                </h2>
              </div>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Örnek haftalık liderlik tablosu önizlemesi
              </p>
            </div>

            <div className="divide-y divide-[var(--border)]/70">
              {LEADERBOARD_DEMO.map((entry) => (
                <div
                  key={entry.rank}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                        entry.rank === 1
                          ? "bg-[#FFD140] text-[#05080D]"
                          : entry.rank === 2
                            ? "bg-slate-300 text-[#05080D]"
                            : entry.rank === 3
                              ? "bg-amber-700 text-white"
                              : "bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {entry.rank}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[var(--text-primary)]">
                        {entry.handle}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {entry.favoriteTeam} · {entry.streak} gün seri
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-extrabold tabular-nums text-[var(--primary)]">
                    {entry.points}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <CommunityPoll />
        </aside>
      </div>
    </div>
  );
}
