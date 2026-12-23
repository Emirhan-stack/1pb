import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarDays } from "lucide-react";
import { MatchesCenter } from "@/components/MatchesCenter";
import { ScorersWidget } from "@/components/ScorersWidget";
import { getLiveMatches } from "@/lib/matches";
import { getLiveScorers } from "@/lib/scorers";
import { getLiveStandings } from "@/lib/standings";

export const metadata: Metadata = {
  title: "Maçlar & Puan Durumu",
  description:
    "Futbol, basketbol ve voleybol maç skorları, günün programı, puan durumları ve gol krallığı.",
  alternates: { canonical: "/maclar" },
};

async function LiveMatchesCenter() {
  const [matches, standingsGroups, scorerGroups] = await Promise.all([
    getLiveMatches(),
    getLiveStandings(),
    getLiveScorers(),
  ]);
  return (
    <div className="space-y-8">
      <MatchesCenter matches={matches} standingsGroups={standingsGroups} />
      <ScorersWidget groups={scorerGroups} />
    </div>
  );
}

export default function MatchesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <CalendarDays className="h-3.5 w-3.5" />
          <span>Maç Merkezi</span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Skorlar & <span className="brand-gradient-text">Puan Durumu</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Süper Lig, Avrupa 5 büyük lig (canlı), Türkiye Kupası ve gol krallığı
          tek ekranda.
        </p>
      </header>

      <Suspense fallback={<MatchesCenter matches={[]} />}>
        <LiveMatchesCenter />
      </Suspense>
    </div>
  );
}
