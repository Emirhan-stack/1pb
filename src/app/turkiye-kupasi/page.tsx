import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CalendarDays, MapPin, Trophy } from "lucide-react";
import { SportBadge } from "@/components/SportBadge";
import { getLiveMatches } from "@/lib/matches";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Türkiye Kupası Maç Sonuçları & Fikstür",
  description:
    "Ziraat Türkiye Kupası canlı skorları, maç sonuçları, eleme ve grup karşılaşmaları 1pasabakar'da.",
  alternates: { canonical: "/turkiye-kupasi" },
  keywords: [
    "türkiye kupası",
    "ziraat türkiye kupası",
    "türkiye kupası maç sonuçları",
    "türkiye kupası fikstür",
    "1pasabakar",
  ],
};

async function LiveCupMatches() {
  const allMatches = await getLiveMatches();
  const cupMatches = allMatches.filter((m) =>
    m.league.toLocaleLowerCase("tr-TR").includes("türkiye kupası")
  );

  if (cupMatches.length === 0) {
    return (
      <div className="surface-card rounded-3xl p-10 text-center">
        <Trophy className="mx-auto h-10 w-10 text-[var(--accent-gold)] opacity-80" />
        <h2 className="mt-4 font-display text-2xl font-extrabold uppercase text-[var(--text-primary)]">
          Henüz Girilmiş Türkiye Kupası Maçı Yok
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
          Yönetici panelindeki <strong>Maç / Kupa</strong> sekmesinden Ziraat
          Türkiye Kupası maçlarını eklediğin anda bu sayfada ve üst skor şeridinde
          canlı yayınlanır.
        </p>
        <Link
          href="/maclar"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-xs font-extrabold text-[var(--on-primary)]"
        >
          <span>Tüm Maçlara Git</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cupMatches.map((match) => (
        <article
          key={match.id}
          className="surface-card flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-[var(--accent-gold)]/55"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SportBadge sport={match.sport} compact />
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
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

          <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            <div>
              <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                {match.homeTeam}
              </p>
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                {match.homeShort}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2 text-center font-mono text-xl font-extrabold tabular-nums text-[var(--text-primary)]">
              {match.homeScore !== null && match.awayScore !== null
                ? `${match.homeScore} : ${match.awayScore}`
                : "VS"}
            </div>
            <div className="text-right">
              <p className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                {match.awayTeam}
              </p>
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                {match.awayShort}
              </p>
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
  );
}

export default function TurkiyeKupasiPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Maçlar", path: "/maclar" },
    { name: "Türkiye Kupası", path: "/turkiye-kupasi" },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <header className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/35 bg-[var(--accent-gold-soft)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-gold)]">
          <Trophy className="h-3.5 w-3.5" />
          <span>Ziraat Türkiye Kupası</span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Türkiye <span className="gold-gradient-text">Kupası</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Güncel eleme ve grup karşılaşmaları, maç sonuçları ve kupa programı tek
          sayfada.
        </p>
        <div className="mt-4">
          <Link
            href="/maclar"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)] hover:underline"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Tüm Lig Maçlarını Gör →</span>
          </Link>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
            Yükleniyor...
          </div>
        }
      >
        <LiveCupMatches />
      </Suspense>
    </div>
  );
}
