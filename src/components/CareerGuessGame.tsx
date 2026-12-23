"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Flame,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { CAREER_PUZZLES, type CareerPuzzle } from "@/data/careerPlayers";
import { recordGameResult, useGameProgress } from "@/lib/useGameProgress";
import { SportBadge } from "./SportBadge";

const MAX_ATTEMPTS = 5;

function normalizeText(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase("tr-TR")
    .replaceAll("ı", "i")
    .replaceAll("ğ", "g")
    .replaceAll("ü", "u")
    .replaceAll("ş", "s")
    .replaceAll("ö", "o")
    .replaceAll("ç", "c")
    .replace(/\s+/g, " ");
}

function isCorrectGuess(puzzle: CareerPuzzle, input: string): boolean {
  const norm = normalizeText(input);
  if (!norm) return false;
  return puzzle.acceptedAnswers.some((ans) => normalizeText(ans) === norm);
}

export function CareerGuessGame() {
  const progress = useGameProgress();
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [guesses, setGuesses] = useState<string[]>([]);
  const [hintLevel, setHintLevel] = useState(0); // 0..3
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [earnedXp, setEarnedXp] = useState(0);
  const [copied, setCopied] = useState(false);

  const puzzle = CAREER_PUZZLES[puzzleIndex];
  const visibleClubsCount =
    status !== "playing"
      ? puzzle.clubs.length
      : Math.min(puzzle.clubs.length, 2 + guesses.length + (hintLevel > 0 ? 1 : 0));

  const suggestions =
    guess.trim().length >= 2 && status === "playing"
      ? CAREER_PUZZLES.filter((p) =>
          normalizeText(p.name).includes(normalizeText(guess))
        ).slice(0, 4)
      : [];

  const submitGuess = (rawValue: string) => {
    const cleaned = rawValue.trim();
    if (!cleaned || status !== "playing") return;

    const nextGuesses = [...guesses, cleaned];
    setGuesses(nextGuesses);
    setGuess("");

    if (isCorrectGuess(puzzle, cleaned)) {
      const xp = Math.max(
        40,
        120 - (nextGuesses.length - 1) * 18 - hintLevel * 12
      );
      setEarnedXp(xp);
      setStatus("won");
      recordGameResult({ xpEarned: xp, solvedCareerId: puzzle.id });
      return;
    }

    if (nextGuesses.length >= MAX_ATTEMPTS) {
      setEarnedXp(15);
      setStatus("lost");
      recordGameResult({ xpEarned: 15 });
    }
  };

  const handleNext = () => {
    setPuzzleIndex((prev) => (prev + 1) % CAREER_PUZZLES.length);
    setGuess("");
    setGuesses([]);
    setHintLevel(0);
    setStatus("playing");
    setEarnedXp(0);
    setCopied(false);
  };

  const handleReset = () => {
    setGuess("");
    setGuesses([]);
    setHintLevel(0);
    setStatus("playing");
    setEarnedXp(0);
    setCopied(false);
  };

  const handleCopyShare = async () => {
    const squares = guesses
      .map((_, i) =>
        status === "won" && i === guesses.length - 1 ? "🟩" : "🟥"
      )
      .join("");
    const text = `1pasabakar · Kariyerden Tahmin (#${puzzleIndex + 1})\n${squares} (${
      status === "won" ? `${guesses.length}/${MAX_ATTEMPTS}` : `X/${MAX_ATTEMPTS}`
    })\n+${earnedXp} XP · @1pasabakartv`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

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
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-gold-soft)] px-3 py-1.5 font-mono text-[var(--accent-gold)]">
            <Flame className="h-3.5 w-3.5" />
            {progress.streak} seri
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-3 py-1.5 font-mono text-[var(--primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            {progress.xp} XP
          </span>
        </div>
      </div>

      {/* Puzzle Selector Dots */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {CAREER_PUZZLES.map((item, idx) => {
          const solved = progress.solvedCareerIds.includes(item.id);
          const active = idx === puzzleIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPuzzleIndex(idx);
                setGuess("");
                setGuesses([]);
                setHintLevel(0);
                setStatus("playing");
                setEarnedXp(0);
                setCopied(false);
              }}
              className={`h-8 min-w-8 rounded-lg px-2.5 font-mono text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : solved
                    ? "border border-[var(--primary)]/40 bg-[var(--primary-soft)] text-[var(--primary)]"
                    : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
              title={`Soru ${idx + 1}${solved ? " (Çözüldü)" : ""}`}
            >
              {solved ? "✓" : idx + 1}
            </button>
          );
        })}
      </div>

      <section className="surface-card overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div>
            <div className="flex items-center gap-2">
              <SportBadge sport={puzzle.sport} />
              <span className="rounded-full bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--text-muted)]">
                #{puzzleIndex + 1} / {CAREER_PUZZLES.length}
              </span>
            </div>
            <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              Kariyerden Tahmin
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Aşağıdaki kulüp geçmişine bakıp bu efsane sporcuyu{" "}
              <strong>{MAX_ATTEMPTS} denemede</strong> bul.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Kalan Hak
            </p>
            <p className="font-mono text-2xl font-extrabold text-[var(--text-primary)]">
              {Math.max(0, MAX_ATTEMPTS - guesses.length)}
            </p>
          </div>
        </div>

        {/* Career Timeline */}
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Kulüp Kariyeri ({visibleClubsCount}/{puzzle.clubs.length} açık)
            </p>
            {status === "playing" && hintLevel < 3 && (
              <button
                type="button"
                onClick={() => setHintLevel((prev) => Math.min(3, prev + 1))}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--accent-gold-soft)] px-3 py-1 text-[11px] font-bold text-[var(--accent-gold)] hover:opacity-90 cursor-pointer"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>İpucu Aç (-12 XP)</span>
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {puzzle.clubs.map((club, idx) => {
              const revealed = idx < visibleClubsCount;
              return (
                <div key={`${club.name}-${club.years}`} className="flex items-center gap-2.5">
                  <div
                    className={`rounded-2xl border px-4 py-3 transition-all ${
                      revealed
                        ? "border-[var(--primary)]/35 bg-[var(--surface-elevated)]"
                        : "border-dashed border-[var(--border-strong)] bg-[var(--surface-elevated)]/40"
                    }`}
                  >
                    <p className="font-mono text-[10px] font-semibold text-[var(--text-muted)]">
                      {revealed ? club.years : "???? – ????"}
                    </p>
                    <p
                      className={`mt-0.5 font-display text-lg font-extrabold uppercase tracking-tight ${
                        revealed
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] select-none"
                      }`}
                    >
                      {revealed ? club.name : "GİZLİ KULÜP"}
                    </p>
                  </div>
                  {idx < puzzle.clubs.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Progressive Hint Pills */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/70 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Ülke
            </p>
            <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">
              {hintLevel >= 1 || guesses.length >= 1 || status !== "playing"
                ? puzzle.nationality
                : "🔒 1. tahminde / ipucuyla açılır"}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/70 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Mevki / Dönem
            </p>
            <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">
              {hintLevel >= 2 || guesses.length >= 2 || status !== "playing"
                ? `${puzzle.position} (${puzzle.era})`
                : "🔒 2. tahminde / ipucuyla açılır"}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/70 p-3">
            <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold)]">
              <HelpCircle className="h-3 w-3" />
              Özel İpucu
            </p>
            <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
              {hintLevel >= 3 || guesses.length >= 3 || status !== "playing"
                ? puzzle.hint
                : "🔒 3. tahminde / ipucuyla açılır"}
            </p>
          </div>
        </div>

        {/* Input Area */}
        {status === "playing" && (
          <div className="mt-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitGuess(guess);
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Sporcu adını yaz (ör. Sneijder, Alex, Hidayet...)"
                className="flex-1 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
                autoComplete="off"
              />
              <button
                type="submit"
                className="rounded-2xl bg-[var(--primary)] px-6 py-3 text-sm font-extrabold text-[var(--on-primary)] transition-colors hover:bg-[var(--primary-hover)] cursor-pointer"
              >
                Tahmin Et
              </button>
            </form>

            {suggestions.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => submitGuess(s.name)}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Guess History */}
        {guesses.length > 0 && (
          <div className="mt-6 space-y-2">
            {guesses.map((g, i) => {
              const correct = status === "won" && i === guesses.length - 1;
              return (
                <div
                  key={`${g}-${i}`}
                  className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-bold ${
                    correct
                      ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-500"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {correct ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {g}
                  </span>
                  <span className="font-mono text-xs">
                    {i + 1}/{MAX_ATTEMPTS}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* End Banner */}
        {status !== "playing" && (
          <div
            className={`mt-6 rounded-2xl border p-5 ${
              status === "won"
                ? "border-[var(--primary)]/50 bg-[var(--primary-soft)]"
                : "border-[var(--accent-gold)]/40 bg-[var(--accent-gold-soft)]"
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="inline-flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
                  <Trophy
                    className={`h-5 w-5 ${
                      status === "won"
                        ? "text-[var(--primary)]"
                        : "text-[var(--accent-gold)]"
                    }`}
                  />
                  {status === "won"
                    ? `Harika! ${puzzle.name}`
                    : `Doğru Cevap: ${puzzle.name}`}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {puzzle.hint} · <strong className="font-mono">+{earnedXp} XP</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Skoru Paylaş</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Tekrar</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer"
                >
                  <span>Sonraki Sporcu</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
