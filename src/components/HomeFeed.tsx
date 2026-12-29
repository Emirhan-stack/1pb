"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  Clock,
  Flame,
  Gamepad2,
  Play,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useState } from "react";
import { GAME_MODULES } from "@/data/games";
import { STANDINGS_BY_SPORT } from "@/data/matches";
import { NEWS_ARTICLES } from "@/data/news";
import type { ReelItem } from "@/data/reels";
import { SPORT_FILTERS, SPORT_META } from "@/data/sports";
import { TRANSFERS } from "@/data/transfers";
import type { ScorersGroup } from "@/lib/scorers";
import type { LiveStandingsGroup } from "@/lib/standings";
import { useFavoriteTeam } from "@/lib/useFavoriteTeam";
import type { MatchItem, NewsArticle, PollData, SportFilter, TransferItem } from "@/lib/types";
import { ColumnsStrip } from "./ColumnsStrip";
import { CommunityPoll } from "./CommunityPoll";
import { FavoriteTeamModal } from "./FavoriteTeamModal";
import { NewsCard } from "./NewsCard";
import { ReelsStrip } from "./ReelsStrip";
import { ScorersWidget } from "./ScorersWidget";
import { InstagramIcon } from "./SocialIcons";
import { SportBadge } from "./SportBadge";
import { StandingsWidget } from "./StandingsWidget";

const STATUS_LABELS = {
  soylenti: { label: "Söylenti", className: "bg-amber-500/15 text-amber-500" },
  gorusme: { label: "Görüşme", className: "bg-[var(--secondary-soft)] text-[var(--secondary)]" },
  resmi: { label: "Resmi", className: "bg-[var(--primary-soft)] text-[var(--primary)]" },
} as const;

export function HomeFeed({
  articles = NEWS_ARTICLES,
  matches = [],
  standingsGroups,
  transfers = TRANSFERS,
  reels,
  scorerGroups = [],
  activePoll,
}: {
  articles?: NewsArticle[];
  matches?: MatchItem[];
  standingsGroups?: LiveStandingsGroup[];
  transfers?: TransferItem[];
  reels?: ReelItem[];
  scorerGroups?: ScorersGroup[];
  activePoll?: PollData | null;
}) {
  const [filter, setFilter] = useState<SportFilter>("tumu");
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const { team: favoriteTeam } = useFavoriteTeam();

  const favoriteStanding = favoriteTeam
    ? STANDINGS_BY_SPORT[favoriteTeam.sport].rows.find(
        (r) =>
          r.short === favoriteTeam.short ||
          r.team.toLowerCase().includes(favoriteTeam.name.toLowerCase())
      )
    : undefined;

  const featuredArticle = articles.find((a) => a.featured) ?? articles[0];
  const sideHighlights = featuredArticle
    ? articles.filter((a) => a.slug !== featuredArticle.slug).slice(0, 3)
    : [];

  const filteredNews = articles.filter((article) =>
    filter === "tumu" ? true : article.sport === filter
  );

  const filteredMatches = matches
    .filter((match) => (filter === "tumu" ? true : match.sport === filter))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      {/* HERO BROADCAST BANNER */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] shadow-2xl">
        {/* Background mood texture from user's uploaded artwork */}
        <Image
          src="/brand/brand-bg-neon.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="object-cover object-center opacity-90"
        />
        <div
          className="absolute inset-0"
          style={{ background: "var(--hero-overlay)" }}
        />
        <div className="halftone-dots absolute inset-0 opacity-40" />

        <div className="relative z-10 grid gap-5 p-5 sm:gap-8 sm:p-10 lg:grid-cols-12 lg:items-center">
          {/* Left: Featured Story + Brand Punch */}
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#54F514]/40 bg-black/50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#54F514] backdrop-blur-sm">
                <Flame className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                Bir Pas, Her Şeyi Değiştirebilir
              </span>
              {featuredArticle && <SportBadge sport={featuredArticle.sport} inverted />}
            </div>

            <h1 className="mt-3.5 sm:mt-5 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-white sm:text-6xl">
              {featuredArticle
                ? featuredArticle.title
                : "1pasabakar: Futbol, Basketbol & Voleybol"}
            </h1>

            <p className="mt-2.5 sm:mt-4 max-w-2xl text-[13px] leading-relaxed text-slate-200 sm:text-base line-clamp-3 sm:line-clamp-none">
              {featuredArticle
                ? featuredArticle.summary
                : "Canlı skorlar, puan durumları, gol krallığı, analizler ve mini oyunlar tek ekranda."}
            </p>

            <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                href={featuredArticle ? `/haber/${featuredArticle.slug}` : "/maclar"}
                className="inline-flex items-center gap-2 rounded-full bg-[#54F514] px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-extrabold text-[#05080D] transition-all hover:scale-[1.02] hover:bg-[#70ff38]"
              >
                <span>{featuredArticle ? "Analizi Oku" : "Maçları Gör"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/oyunlar"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-bold text-white backdrop-blur-sm transition-all hover:border-[#00D4FF] hover:bg-white/15"
              >
                <Gamepad2 className="h-4 w-4 text-[#FFD140]" />
                <span>Oyun Alanı</span>
              </Link>
            </div>

            {featuredArticle && (
              <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-3 sm:gap-4 text-[11px] sm:text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#00D4FF]" />
                  {featuredArticle.relativeTime} · {featuredArticle.readTime}
                </span>
                <span>·</span>
                <span>{featuredArticle.league}</span>
                <span>·</span>
                <span>{featuredArticle.views} görüntülenme</span>
              </div>
            )}
          </div>

          {/* Right: Stacked Top Headlines (desktop only — keeps mobile hero crisp) */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-black/55 p-4 backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="font-display text-sm font-bold uppercase tracking-widest text-[#00D4FF]">
                  Öne Çıkan Başlıklar
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  3 Branş
                </span>
              </div>

              <div className="divide-y divide-white/10">
                {sideHighlights.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/haber/${item.slug}`}
                    className="group flex flex-col gap-1.5 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <SportBadge sport={item.sport} compact inverted />
                      <span className="text-[11px] text-slate-400">
                        {item.relativeTime}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold leading-snug text-white transition-colors group-hover:text-[#54F514]">
                      {item.title}
                    </h2>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAVORITE TEAM PERSONALIZED BAR */}
      {favoriteTeam && (
        <section
          className="mt-6 flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between"
          style={{
            borderColor: `${favoriteTeam.primaryColor}55`,
          }}
        >
          <div className="flex items-center gap-3.5">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold uppercase text-white shadow"
              style={{
                background: `linear-gradient(135deg, ${favoriteTeam.primaryColor}, ${favoriteTeam.secondaryColor})`,
                textShadow: "0 1px 4px rgba(0,0,0,0.8)",
              }}
            >
              {favoriteTeam.short}
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--primary)]">
                Favori Takım Kısayolun
              </p>
              <p className="font-display text-xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                {favoriteTeam.name}
                {favoriteStanding && (
                  <span className="ml-2 font-mono text-xs font-bold text-[var(--text-secondary)]">
                    #{favoriteStanding.rank} · {favoriteStanding.points} puan
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTeamModalOpen(true)}
              className="rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Değiştir
            </button>
            <Link
              href={`/takim/${favoriteTeam.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-bold text-[var(--on-primary)]"
            >
              <span>Takım Sayfası</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      )}

      {/* FILTER BAR */}
      <section
        id="gundem"
        className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between scroll-mt-24"
      >
        <div>
          <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            Gündem Akışı
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Futbol, basketbol ve voleybolda günün öne çıkan gelişmeleri
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5"
          role="tablist"
          aria-label="Branş filtresi"
        >
          {SPORT_FILTERS.map((item) => {
            const active = filter === item.id;
            const dotColor =
              item.id === "tumu"
                ? "var(--primary)"
                : SPORT_META[item.id].colorVar;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? "bg-[var(--primary)] text-[var(--on-primary)] shadow-sm"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.id !== "tumu" && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: active ? "var(--on-primary)" : dotColor,
                    }}
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* FILTERED MATCHES STRIP (horizontal snap scroll on mobile, 4-col grid on desktop) */}
      {filteredMatches.length > 0 && (
        <section className="mt-5 flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {filteredMatches.map((match) => (
          <Link
            key={match.id}
            href="/maclar"
            className="surface-card group shrink-0 w-[72vw] max-w-[260px] snap-start sm:w-auto sm:max-w-none flex flex-col justify-between rounded-2xl p-3.5 sm:p-4 transition-all hover:border-[var(--primary)]/45"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {match.league}
              </span>
              {match.status === "live" ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--badge-live)]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--badge-live)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--badge-live)] animate-pulse" />
                  {match.timeLabel}
                </span>
              ) : (
                <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                  {match.timeLabel}
                </span>
              )}
            </div>

            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 min-w-0">
                  {match.homeLogoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={match.homeLogoUrl}
                      alt={match.homeTeam}
                      className="h-4 w-4 shrink-0 object-contain"
                      loading="lazy"
                    />
                  )}
                  <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {match.homeTeam}
                  </span>
                </span>
                <span className="font-mono text-sm font-extrabold tabular-nums text-[var(--text-primary)]">
                  {match.homeScore ?? "-"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 min-w-0">
                  {match.awayLogoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={match.awayLogoUrl}
                      alt={match.awayTeam}
                      className="h-4 w-4 shrink-0 object-contain"
                      loading="lazy"
                    />
                  )}
                  <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                    {match.awayTeam}
                  </span>
                </span>
                <span className="font-mono text-sm font-extrabold tabular-nums text-[var(--text-primary)]">
                  {match.awayScore ?? "-"}
                </span>
              </div>
            </div>
          </Link>
          ))}
        </section>
      )}

      {/* MAIN TWO-COLUMN EDITORIAL LAYOUT */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: News Grid */}
        <div className="lg:col-span-8">
          <div className="grid gap-5 sm:grid-cols-2">
            {filteredNews.map((article) => (
              <NewsCard key={article.slug} article={article} />
            ))}
          </div>
        </div>

        {/* Right: Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <StandingsWidget compact liveGroups={standingsGroups} />

          <ScorersWidget compact groups={scorerGroups} />

          {/* Transfer Radar Mini Widget */}
          <section className="surface-card rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-display text-xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
                <ArrowLeftRight className="h-4 w-4 text-[var(--secondary)]" />
                Transfer Radarı
              </h2>
              <Link
                href="/transfer"
                className="text-xs font-semibold text-[var(--secondary)] hover:underline"
              >
                Tümü →
              </Link>
            </div>

            <div className="mt-4 divide-y divide-[var(--border)]">
              {transfers.length === 0 ? (
                <p className="py-2 text-xs text-[var(--text-muted)]">
                  Yeni transfer kayıtları yakında eklenecek.
                </p>
              ) : (
                transfers.slice(0, 3).map((tr) => {
                const st = STATUS_LABELS[tr.status];
                return (
                  <div key={tr.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--text-primary)]">
                        {tr.player}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${st.className}`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {tr.fromClub} → <strong className="text-[var(--text-primary)]">{tr.toClub}</strong>
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${tr.reliability}%`,
                            background:
                              "linear-gradient(90deg, var(--accent-blue), var(--secondary), var(--primary))",
                          }}
                        />
                      </div>
                      <span className="font-mono text-[10px] font-bold tabular-nums text-[var(--text-muted)]">
                        %{tr.reliability}
                      </span>
                    </div>
                  </div>
                );
              })
              )}
            </div>
          </section>

          <CommunityPoll poll={activePoll} />
        </aside>
      </div>

      {/* EDITORIAL COLUMNS & SPECIAL FEATURES (desktop only) */}
      {articles.length > 1 && (
        <div className="hidden md:block">
          <ColumnsStrip articles={articles} />
        </div>
      )}

      {/* INSTAGRAM REELS / YOUTUBE SHORTS STRIP (desktop only) */}
      <div className="hidden md:block">
        <ReelsStrip items={reels} />
      </div>

      {/* 1P GAMES SHOWCASE STRIP */}
      <section className="relative mt-14 overflow-hidden rounded-3xl border border-[var(--accent-gold)]/30 bg-[var(--surface)] p-6 sm:p-10">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
          style={{ background: "linear-gradient(135deg, #FFD140, #FF7630)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full opacity-15 blur-3xl"
          style={{ background: "linear-gradient(135deg, #54F514, #00D4FF)" }}
        />

        <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--accent-gold)]/30 bg-black/5 dark:bg-black/60 p-2">
                <Image
                  src="/brand/logo-1p-gold.png"
                  alt="1P Oyunlar logosu"
                  width={60}
                  height={48}
                  className="h-auto w-12 object-contain drop-shadow-[0_6px_14px_rgba(255,209,64,0.35)]"
                />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-gold)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Modüler Oyun Merkezi
                </span>
                <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight sm:text-4xl">
                  <span className="gold-gradient-text">1PAS OYUNLAR</span>
                </h2>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              Oyun fikirleri geliştikçe buraya tak-çalıştır modüller olarak eklenecek.
              Günlük seri (streak), altın rozetler ve arkadaş grubuna özel liderlik
              tablosu altyapısı şimdiden hazır.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/oyunlar"
                className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-[#05080D] transition-transform hover:scale-[1.02]"
                style={{
                  background: "linear-gradient(100deg, #FFD140 0%, #FF9838 100%)",
                }}
              >
                <Trophy className="h-4 w-4" />
                <span>Oyun Vitrinini Gör</span>
              </Link>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {GAME_MODULES.filter((g) => g.status === "aktif").length} oyun yayında ·{" "}
                {GAME_MODULES.length} modül
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {GAME_MODULES.slice(0, 4).map((game) => {
              const isLive = game.status === "aktif" && Boolean(game.href);
              return (
                <Link
                  key={game.id}
                  href={game.href ?? "/oyunlar"}
                  className={`group rounded-2xl border p-4 transition-all ${
                    isLive
                      ? "border-[var(--primary)]/45 bg-[var(--surface-elevated)] hover:border-[var(--primary)]"
                      : "border-[var(--border)] bg-[var(--surface-elevated)]/80 hover:border-[var(--accent-gold)]/55"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        isLive
                          ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                          : "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]"
                      }`}
                    >
                      {game.formatTag}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                      +{game.xpReward} XP
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">
                    {game.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {game.subtitle}
                  </p>
                  {isLive && (
                    <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--primary)]">
                      Hemen Oyna <ArrowRight className="h-3 w-3" />
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SOCIAL CTA BANNER */}
      <section className="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-center gap-4">
          <span className="ring-brand-gradient rounded-full p-[2px] shrink-0">
            <span className="block h-14 w-14 overflow-hidden rounded-full bg-black">
              <Image
                src="/brand/logo-main.png"
                alt="1pasabakartv"
                width={56}
                height={56}
                className="h-full w-full object-cover"
              />
            </span>
          </span>
          <div>
            <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              Sosyal Medyada Anlık Takip
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Kısa videolar, günün pasları ve maç sonu yorumları @1pasabakartv&apos;de.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="https://www.instagram.com/1pasabakartv/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-bold text-[var(--on-primary)] transition-colors hover:bg-[var(--primary-hover)]"
          >
            <InstagramIcon className="h-4 w-4" />
            <span>Instagram&apos;da Takip Et</span>
          </a>
          <a
            href="https://www.youtube.com/@1pasabakar"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 py-2.5 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
          >
            <Play className="h-4 w-4" />
            <span>YouTube</span>
          </a>
        </div>
      </section>
      <FavoriteTeamModal
        open={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
      />
    </div>
  );
}
