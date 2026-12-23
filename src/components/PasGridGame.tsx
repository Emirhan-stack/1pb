"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Grid3x3,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { useState } from "react";
import { recordGameResult, useGameProgress } from "@/lib/useGameProgress";

interface GridCellDef {
  row: string;
  col: string;
  answers: string[];
  displayHint: string;
}

const ROWS = ["Galatasaray", "Fenerbahçe", "Beşiktaş"] as const;
const COLS = ["Inter", "Real Madrid", "Barcelona"] as const;

const CELLS: GridCellDef[] = [
  {
    row: "Galatasaray",
    col: "Inter",
    answers: ["sneijder", "wesley sneijder", "melO", "felipe melo", "melo", "emre belozoglu", "emre", "hakan sukur", "okan buruk", "alex telles", "telles", "pandev", "goran pandev"],
    displayHint: "2010 üçleme şampiyonu Hollandalı 10 numara (W. S.)",
  },
  {
    row: "Galatasaray",
    col: "Real Madrid",
    answers: ["hagi", "gheorghe hagi", "sneijder", "wesley sneijder", "hamit altintop", "hamit"],
    displayHint: "UEFA Kupası efsanesi Rumen 10 numara (G. H.)",
  },
  {
    row: "Galatasaray",
    col: "Barcelona",
    answers: ["hagi", "gheorghe hagi", "arda turan", "arda", "popescu", "gheorghe popescu", "frank de boer", "de boer"],
    displayHint: "Bayrampaşa'dan La Liga devine giden kanat (A. T.)",
  },
  {
    row: "Fenerbahçe",
    col: "Inter",
    answers: ["emre belozoglu", "emre", "caner erkin", "caner", "edin dzeko", "dzeko"],
    displayHint: "Bosnalı yıldız golcü (E. D.) veya Türk orta saha (E. B.)",
  },
  {
    row: "Fenerbahçe",
    col: "Real Madrid",
    answers: ["roberto carlos", "carlos", "mesut ozil", "mesut", "ozil", "arda guler", "nicolas anelka", "anelka"],
    displayHint: "Sol bek efsanesi (R. C.) veya genç yıldız (A. G.)",
  },
  {
    row: "Fenerbahçe",
    col: "Barcelona",
    answers: ["rustu recber", "rustu", "robert enke", "enke"],
    displayHint: "2002 Dünya Kupası'nda devleşen Türk kaleci (R. R.)",
  },
  {
    row: "Beşiktaş",
    col: "Inter",
    answers: ["ricardo quaresma", "quaresma", "gary medel", "medel", "federico giunti", "giunti"],
    displayHint: "Trivela ustası Portekizli (R. Q.)",
  },
  {
    row: "Beşiktaş",
    col: "Real Madrid",
    answers: ["pepe", "guti", "guti hernandez"],
    displayHint: "Sarı saçlı İspanyol maestro (G.) veya Portekizli stoper (P.)",
  },
  {
    row: "Beşiktaş",
    col: "Barcelona",
    answers: ["ricardo quaresma", "quaresma", "adriano", "miralem pjanic", "pjanic"],
    displayHint: "Trivela ustası Portekizli (R. Q.) veya Brezilyalı bek (A.)",
  },
];

function norm(value: string): string {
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

function cellKey(row: string, col: string) {
  return `${row}__${col}`;
}

export function PasGridGame() {
  const progress = useGameProgress();
  const [solved, setSolved] = useState<Record<string, string>>({});
  const [activeCell, setActiveCell] = useState<GridCellDef | null>(null);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [copied, setCopied] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(false);

  const solvedCount = Object.keys(solved).length;

  const handleSubmit = () => {
    if (!activeCell || !input.trim()) return;
    const guess = norm(input);
    const matched = activeCell.answers.some((a) => norm(a) === guess);

    if (!matched) {
      setFeedback("Bu iki kulüpte de oynamış başka bir isim dene.");
      return;
    }

    const key = cellKey(activeCell.row, activeCell.col);
    const nextSolved = { ...solved, [key]: input.trim() };
    setSolved(nextSolved);
    setInput("");
    setFeedback(null);
    setShowHint(false);
    setActiveCell(null);

    if (Object.keys(nextSolved).length === CELLS.length && !xpAwarded) {
      setXpAwarded(true);
      recordGameResult({ xpEarned: 140 });
    } else if (!xpAwarded) {
      recordGameResult({ xpEarned: 15 });
    }
  };

  const handleReset = () => {
    setSolved({});
    setActiveCell(null);
    setInput("");
    setFeedback(null);
    setShowHint(false);
    setCopied(false);
    setXpAwarded(false);
  };

  const handleShare = async () => {
    const lines = ROWS.map((r) =>
      COLS.map((c) => (solved[cellKey(r, c)] ? "🟩" : "⬜")).join("")
    );
    const text = `1pasabakar · İki Takım Grid (${solvedCount}/9)\n${lines.join("\n")}\n@1pasabakartv`;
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
          <span className="rounded-full bg-[var(--surface-elevated)] border border-[var(--border)] px-3 py-1.5 font-mono text-[var(--text-primary)]">
            {solvedCount}/9
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-3 py-1.5 font-mono text-[var(--primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            {progress.xp} XP
          </span>
        </div>
      </div>

      <section className="surface-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--secondary)]">
              <Grid3x3 className="h-3.5 w-3.5" />
              <span>3×3 Ortak Oyuncu Oyunu</span>
            </div>
            <h1 className="mt-2 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              İki Takım Grid
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Her kutuya hem satır hem sütun takımının formasını giymiş bir oyuncu
              yaz.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--primary)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span>Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Paylaş</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Sıfırla</span>
            </button>
          </div>
        </div>

        {/* 3x3 Grid */}
        <div className="mt-6">
          <div className="grid w-full grid-cols-[72px_1fr_1fr_1fr] gap-1.5 sm:grid-cols-[120px_1fr_1fr_1fr] sm:gap-2.5">
            <div />
            {COLS.map((col) => (
              <div
                key={col}
                className="flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-1 py-2 sm:px-2 sm:py-3 text-center font-display text-xs sm:text-lg font-extrabold uppercase leading-tight tracking-tight text-[var(--secondary)]"
              >
                {col}
              </div>
            ))}

            {ROWS.map((row) => (
              <div key={row} className="contents">
                <div className="flex items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-1 py-2 sm:px-2 sm:py-3 text-center font-display text-[11px] sm:text-base font-extrabold uppercase leading-tight tracking-tight text-[var(--primary)]">
                  {row}
                </div>
                {COLS.map((col) => {
                  const key = cellKey(row, col);
                  const ans = solved[key];
                  const cell = CELLS.find((c) => c.row === row && c.col === col)!;
                  const isActive =
                    activeCell?.row === row && activeCell?.col === col;

                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={Boolean(ans)}
                      onClick={() => {
                        setActiveCell(cell);
                        setInput("");
                        setFeedback(null);
                        setShowHint(false);
                      }}
                      className={`flex min-h-[68px] sm:min-h-[84px] flex-col items-center justify-center rounded-xl sm:rounded-2xl border p-1.5 sm:p-2 text-center transition-all cursor-pointer disabled:cursor-default ${
                        ans
                          ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                          : isActive
                            ? "border-[var(--secondary)] bg-[var(--secondary-soft)] text-[var(--text-primary)]"
                            : "border-[var(--border-strong)] bg-[var(--surface-elevated)]/60 text-[var(--text-muted)] hover:border-[var(--primary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {ans ? (
                        <>
                          <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4 mb-0.5 sm:mb-1" />
                          <span className="text-[10px] sm:text-xs font-extrabold capitalize leading-tight">
                            {ans}
                          </span>
                        </>
                      ) : (
                        <span className="text-[10px] sm:text-xs font-bold">
                          Tahmin
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Active Cell Guess Drawer */}
        {activeCell && (
          <div className="mt-6 rounded-2xl border border-[var(--secondary)]/45 bg-[var(--surface-elevated)] p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
                {activeCell.row} × {activeCell.col}
              </p>
              <button
                type="button"
                onClick={() => setActiveCell(null)}
                aria-label="Kapat"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
              className="mt-3 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="text"
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Futbolcu adını yaz..."
                className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[var(--primary)] px-5 py-2.5 text-sm font-extrabold text-[var(--on-primary)] cursor-pointer"
              >
                Kontrol Et
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-gold)] cursor-pointer"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                <span>İpucu Göster</span>
              </button>
              {feedback && (
                <p className="text-xs font-semibold text-rose-500">{feedback}</p>
              )}
            </div>

            {showHint && (
              <p className="mt-2 rounded-lg bg-[var(--accent-gold-soft)] px-3 py-2 text-xs text-[var(--accent-gold)]">
                {activeCell.displayHint}
              </p>
            )}
          </div>
        )}

        {solvedCount === CELLS.length && (
          <div className="mt-6 rounded-2xl border border-[var(--primary)]/50 bg-[var(--primary-soft)] p-5 text-center">
            <Trophy className="mx-auto h-7 w-7 text-[var(--primary)]" />
            <p className="mt-2 font-display text-3xl font-extrabold uppercase text-[var(--text-primary)]">
              9/9 Kusursuz!
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Skorunu kopyalayıp @1pasabakartv etiketleyerek Story&apos;de paylaşabilirsin.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
