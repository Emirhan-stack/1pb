"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Minus,
  Plus,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { MATCHES } from "@/data/matches";
import type { MatchItem } from "@/lib/types";
import { recordGameResult, useGameProgress } from "@/lib/useGameProgress";
import { SportBadge } from "./SportBadge";

type PredictionMap = Record<string, { home: number; away: number }>;

const STORAGE_KEY = "1pb-score-predictions-v1";
const listeners = new Set<() => void>();
const EMPTY_PREDICTIONS: PredictionMap = {};
let cachedRaw: string | null = null;
let cachedMap: PredictionMap = EMPTY_PREDICTIONS;

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function getSnapshot(): PredictionMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedMap;
    cachedRaw = raw;
    cachedMap = raw ? (JSON.parse(raw) as PredictionMap) : {};
    return cachedMap;
  } catch {
    return {};
  }
}

function savePredictions(map: PredictionMap) {
  try {
    const raw = JSON.stringify(map);
    cachedRaw = raw;
    cachedMap = map;
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((l) => l());
}

function defaultScore(match: MatchItem): { home: number; away: number } {
  if (match.sport === "voleybol") return { home: 3, away: 1 };
  if (match.sport === "basketbol") return { home: 82, away: 78 };
  return { home: 2, away: 1 };
}

function clampScore(match: MatchItem, value: number): number {
  if (match.sport === "voleybol") return Math.min(3, Math.max(0, value));
  if (match.sport === "basketbol") return Math.min(140, Math.max(40, value));
  return Math.min(9, Math.max(0, value));
}

export function ScorePredictGame() {
  const progress = useGameProgress();
  const savedMap = useSyncExternalStore<PredictionMap>(
    subscribe,
    getSnapshot,
    () => EMPTY_PREDICTIONS
  );
  const [drafts, setDrafts] = useState<PredictionMap>({});
  const [justSaved, setJustSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const predictableMatches = MATCHES.filter((m) => m.status !== "finished");

  const getScore = (match: MatchItem) =>
    drafts[match.id] ?? savedMap[match.id] ?? defaultScore(match);

  const updateScore = (
    match: MatchItem,
    side: "home" | "away",
    delta: number
  ) => {
    const current = getScore(match);
    setDrafts((prev) => ({
      ...prev,
      [match.id]: {
        ...current,
        [side]: clampScore(match, current[side] + delta),
      },
    }));
    setJustSaved(false);
  };

  const handleSaveAll = () => {
    const merged: PredictionMap = { ...savedMap };
    let newCount = 0;
    for (const m of predictableMatches) {
      if (!savedMap[m.id]) newCount += 1;
      merged[m.id] = getScore(m);
    }
    savePredictions(merged);
    if (newCount > 0) {
      recordGameResult({ xpEarned: newCount * 30 });
    }
    setDrafts({});
    setJustSaved(true);
  };

  const handleCopySlip = async () => {
    const lines = predictableMatches.map((m) => {
      const s = getScore(m);
      return `${m.homeShort} ${s.home}-${s.away} ${m.awayShort} (${m.league})`;
    });
    const text = `1pasabakar · Haftalık Tahmin Kuponu\n${lines.join("\n")}\n@1pasabakartv`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const savedCount = predictableMatches.filter((m) => Boolean(savedMap[m.id])).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/oyunlar"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Oyunlara Dön</span>
        </Link>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-1.5 font-mono text-[var(--text-secondary)]">
            {savedCount}/{predictableMatches.length} kayıtlı
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-3 py-1.5 font-mono text-[var(--primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            {progress.xp} XP
          </span>
        </div>
      </div>

      <section className="surface-card rounded-3xl p-6 sm:p-8">
        <div className="border-b border-[var(--border)] pb-5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-gold)]">
            <Trophy className="h-3.5 w-3.5" />
            <span>Haftalık Tahmin Ligi</span>
          </div>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            1Pas Skor Tahmini
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Futbol, basketbol ve voleybol maçlarına skor tahminlerini gir, kaydet ve{" "}
            <strong>@1pasabakartv</strong> kuponunu arkadaşlarınla paylaş.
            Tam isabet: +50 puan, doğru sonuç: +20 puan.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {predictableMatches.map((match) => {
            const score = getScore(match);
            const isSaved = Boolean(savedMap[match.id]) && !drafts[match.id];
            return (
              <div
                key={match.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                  isSaved
                    ? "border-[var(--primary)]/40 bg-[var(--primary-soft)]/40"
                    : "border-[var(--border)] bg-[var(--surface-elevated)]/70"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SportBadge sport={match.sport} compact />
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {match.league} · {match.timeLabel}
                    </span>
                  </div>
                  {isSaved && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[var(--primary)]">
                      <Check className="h-3 w-3" /> Kaydedildi
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
                  {/* Home */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                      {match.homeTeam}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateScore(match, "home", -1)}
                        aria-label={`${match.homeTeam} skoru azalt`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center font-mono text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                        {score.home}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateScore(match, "home", 1)}
                        aria-label={`${match.homeTeam} skoru artır`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <span className="hidden sm:inline font-mono text-sm font-bold text-[var(--text-muted)]">
                    :
                  </span>

                  {/* Away */}
                  <div className="flex items-center justify-between gap-3 sm:flex-row-reverse">
                    <span className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-right">
                      {match.awayTeam}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateScore(match, "away", -1)}
                        aria-label={`${match.awayTeam} skoru azalt`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center font-mono text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                        {score.away}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateScore(match, "away", 1)}
                        aria-label={`${match.awayTeam} skoru artır`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
          <p className="text-xs text-[var(--text-muted)]">
            {justSaved
              ? "Tahminlerin kaydedildi! Supabase bağlandığında sıralamaya otomatik işlenecek."
              : "Her yeni tahmin kaydı +30 XP kazandırır (tarayıcıda saklanır)."}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopySlip}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[var(--primary)]" />
                  <span>Kupon Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Kuponu Paylaş</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              className="rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-extrabold text-[var(--on-primary)] transition-colors hover:bg-[var(--primary-hover)] cursor-pointer"
            >
              Tahminleri Kaydet
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
