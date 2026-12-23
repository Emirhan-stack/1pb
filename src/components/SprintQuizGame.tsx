"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { QUIZ_QUESTIONS, type QuizQuestion } from "@/data/quizQuestions";
import { recordGameResult, useGameProgress } from "@/lib/useGameProgress";
import { SportBadge } from "./SportBadge";

const ROUND_SECONDS = 60;

function shuffleQuestions(list: QuizQuestion[]): QuizQuestion[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function SprintQuizGame() {
  const progress = useGameProgress();
  const [phase, setPhase] = useState<"intro" | "playing" | "finished">("intro");
  const [questions, setQuestions] = useState<QuizQuestion[]>(QUIZ_QUESTIONS);
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const advanceTimerRef = useRef<number | null>(null);
  const statsRef = useRef({ score: 0, correctCount: 0, maxCombo: 0 });
  const recordedRef = useRef(false);

  const currentQuestion = questions[index % questions.length];

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    const endAt = Date.now() + ROUND_SECONDS * 1000;

    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setTimeLeft(remaining);

      if (remaining === 0) {
        window.clearInterval(timer);
        clearAdvanceTimer();
        if (!recordedRef.current) {
          recordedRef.current = true;
          const { score: s, correctCount: c, maxCombo: m } = statsRef.current;
          const xp = Math.min(180, Math.max(15, c * 15 + m * 5));
          recordGameResult({ xpEarned: xp, quizScore: s });
        }
        setPhase("finished");
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [phase]);

  const startGame = () => {
    clearAdvanceTimer();
    recordedRef.current = false;
    statsRef.current = { score: 0, correctCount: 0, maxCombo: 0 };
    setQuestions(shuffleQuestions(QUIZ_QUESTIONS));
    setIndex(0);
    setTimeLeft(ROUND_SECONDS);
    setScore(0);
    setCorrectCount(0);
    setCombo(0);
    setMaxCombo(0);
    setSelectedOption(null);
    setCopied(false);
    setPhase("playing");
  };

  const handleAnswer = (optIdx: number) => {
    if (selectedOption !== null || phase !== "playing") return;
    setSelectedOption(optIdx);

    const isRight = optIdx === currentQuestion.correctIndex;
    if (isRight) {
      const nextCombo = combo + 1;
      const multiplier = nextCombo >= 5 ? 3 : nextCombo >= 3 ? 2 : 1;
      const nextScore = score + 100 * multiplier;
      const nextCorrect = correctCount + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);

      statsRef.current = {
        score: nextScore,
        correctCount: nextCorrect,
        maxCombo: nextMaxCombo,
      };
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      setCorrectCount(nextCorrect);
      setScore(nextScore);
    } else {
      setCombo(0);
    }

    clearAdvanceTimer();
    advanceTimerRef.current = window.setTimeout(() => {
      setSelectedOption(null);
      setIndex((prev) => prev + 1);
      advanceTimerRef.current = null;
    }, 650);
  };

  const xpEarned = Math.min(180, Math.max(15, correctCount * 15 + maxCombo * 5));
  const multiplier = combo >= 5 ? 3 : combo >= 3 ? 2 : 1;

  const handleCopyShare = async () => {
    const text = `1pasabakar · 60 Saniye Sprint\nSkor: ${score} · Doğru: ${correctCount} · Maks Kombo: ${maxCombo}x\n+${xpEarned} XP · @1pasabakartv`;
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
            <Trophy className="h-3.5 w-3.5" />
            Rekor: {progress.bestQuizScore}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-3 py-1.5 font-mono text-[var(--primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            {progress.xp} XP
          </span>
        </div>
      </div>

      <section className="surface-card overflow-hidden rounded-3xl p-6 sm:p-10">
        {phase === "intro" && (
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
              <Zap className="h-8 w-8" />
            </div>
            <h1 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight sm:text-5xl">
              <span className="gold-gradient-text">60 Saniye Sprint</span>
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
              Futbol, basketbol ve voleyboldan karışık sorulara 60 saniye boyunca
              cevap ver. Üst üste doğru bildikçe <strong>2x ve 3x kombo çarpanı</strong>{" "}
              devreye girer!
            </p>

            <div className="mx-auto mt-7 grid max-w-md grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5">
                <p className="font-mono text-lg font-extrabold text-[var(--primary)]">
                  60 sn
                </p>
                <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                  Süre
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5">
                <p className="font-mono text-lg font-extrabold text-[var(--accent-gold)]">
                  3x
                </p>
                <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                  Maks Kombo
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5">
                <p className="font-mono text-lg font-extrabold text-[var(--secondary)]">
                  {QUIZ_QUESTIONS.length}
                </p>
                <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                  Soru Havuzu
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={startGame}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-8 py-3.5 text-sm font-extrabold text-[var(--on-primary)] transition-transform hover:scale-[1.03] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Süreyi Başlat</span>
            </button>
          </div>
        )}

        {phase === "playing" && (
          <div>
            {/* HUD */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-sm font-extrabold tabular-nums ${
                    timeLeft <= 10
                      ? "bg-rose-500/20 text-rose-500 animate-pulse"
                      : "bg-[var(--surface-elevated)] text-[var(--text-primary)] border border-[var(--border)]"
                  }`}
                >
                  <Timer className="h-4 w-4" />
                  {timeLeft} sn
                </span>
                <SportBadge sport={currentQuestion.sport} compact />
              </div>

              <div className="flex items-center gap-2">
                {combo >= 2 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-gold-soft)] px-3 py-1 font-mono text-xs font-extrabold text-[var(--accent-gold)]">
                    <Flame className="h-3.5 w-3.5" />
                    {combo} seri ({multiplier}x)
                  </span>
                )}
                <span className="rounded-full bg-[var(--primary-soft)] px-3.5 py-1 font-mono text-sm font-extrabold tabular-nums text-[var(--primary)]">
                  {score} puan
                </span>
              </div>
            </div>

            {/* Timer Bar */}
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
              <div
                className="h-full rounded-full transition-all duration-300 ease-linear"
                style={{
                  width: `${(timeLeft / ROUND_SECONDS) * 100}%`,
                  background:
                    timeLeft <= 10
                      ? "#F43F5E"
                      : "linear-gradient(90deg, var(--accent-blue), var(--secondary), var(--primary))",
                }}
              />
            </div>

            {/* Question */}
            <h2 className="mt-7 font-display text-3xl font-extrabold leading-tight text-[var(--text-primary)] sm:text-4xl">
              {currentQuestion.question}
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((opt, idx) => {
                const picked = selectedOption === idx;
                const isRight = idx === currentQuestion.correctIndex;
                let styleClass =
                  "border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--primary)]";

                if (selectedOption !== null) {
                  if (isRight) {
                    styleClass =
                      "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]";
                  } else if (picked) {
                    styleClass = "border-rose-500 bg-rose-500/15 text-rose-500";
                  } else {
                    styleClass =
                      "border-[var(--border)] bg-[var(--surface-elevated)]/40 text-[var(--text-muted)]";
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(idx)}
                    disabled={selectedOption !== null}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left text-sm font-bold transition-all cursor-pointer disabled:cursor-default ${styleClass}`}
                  >
                    <span>
                      <span className="mr-2 font-mono text-xs opacity-60">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </span>
                    {selectedOption !== null && isRight && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    {selectedOption !== null && picked && !isRight && (
                      <XCircle className="h-4 w-4 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                {currentQuestion.explanation}
              </p>
            )}
          </div>
        )}

        {phase === "finished" && (
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <Trophy className="h-8 w-8" />
            </div>
            <h2 className="mt-4 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              Süre Doldu!
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Toplam <strong className="font-mono text-[var(--primary)]">+{xpEarned} XP</strong> kazandın.
            </p>

            <div className="mx-auto mt-7 grid max-w-lg grid-cols-3 gap-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                <p className="font-mono text-3xl font-extrabold text-[var(--primary)]">
                  {score}
                </p>
                <p className="mt-0.5 text-[11px] font-bold uppercase text-[var(--text-muted)]">
                  Skor
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                <p className="font-mono text-3xl font-extrabold text-[var(--secondary)]">
                  {correctCount}
                </p>
                <p className="mt-0.5 text-[11px] font-bold uppercase text-[var(--text-muted)]">
                  Doğru
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                <p className="font-mono text-3xl font-extrabold text-[var(--accent-gold)]">
                  {maxCombo}x
                </p>
                <p className="mt-0.5 text-[11px] font-bold uppercase text-[var(--text-muted)]">
                  Maks Kombo
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-5 py-3 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--primary)]" />
                    <span>Skor Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Skoru Paylaş</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-3 text-sm font-extrabold text-[var(--on-primary)] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Tekrar Oyna</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
