"use client";

import { Flame, Sparkles, Trophy } from "lucide-react";
import { CAREER_PUZZLES } from "@/data/careerPlayers";
import { useGameProgress } from "@/lib/useGameProgress";

export function GamesStatsBar() {
  const progress = useGameProgress();

  return (
    <div className="grid grid-cols-2 gap-3 shrink-0 sm:grid-cols-4 md:grid-cols-2">
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3.5 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Günlük Seri
        </p>
        <p className="mt-1 inline-flex items-center gap-1 font-mono text-2xl font-extrabold text-[var(--accent-gold)]">
          <Flame className="h-5 w-5" />
          {progress.streak}
        </p>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3.5 text-center">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Toplam Puan
        </p>
        <p className="mt-1 inline-flex items-center gap-1 font-mono text-2xl font-extrabold text-[var(--primary)]">
          <Sparkles className="h-4 w-4" />
          {progress.xp} XP
        </p>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3 text-center">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Çözülen Kariyer
        </p>
        <p className="mt-0.5 font-mono text-lg font-extrabold text-[var(--secondary)]">
          {progress.solvedCareerIds.length}/{CAREER_PUZZLES.length}
        </p>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-5 py-3 text-center">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          Quiz Rekoru
        </p>
        <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-lg font-extrabold text-[var(--text-primary)]">
          <Trophy className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
          {progress.bestQuizScore}
        </p>
      </div>
    </div>
  );
}
