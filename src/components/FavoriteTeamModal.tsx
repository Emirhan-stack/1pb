"use client";

import Link from "next/link";
import { Check, Star, X } from "lucide-react";
import { useState } from "react";
import { SPORT_FILTERS } from "@/data/sports";
import { TEAMS } from "@/data/teams";
import { useFavoriteTeam } from "@/lib/useFavoriteTeam";
import type { SportFilter } from "@/lib/types";
import { SportBadge } from "./SportBadge";

interface FavoriteTeamModalProps {
  open: boolean;
  onClose: () => void;
}

export function FavoriteTeamModal({ open, onClose }: FavoriteTeamModalProps) {
  const { slug: activeSlug, setFavorite } = useFavoriteTeam();
  const [sport, setSport] = useState<SportFilter>("tumu");

  if (!open) return null;

  const filtered = TEAMS.filter((t) =>
    sport === "tumu" ? true : t.sport === sport
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Favori takım seçimi"
      onClick={onClose}
    >
      <div
        className="surface-card relative w-full max-w-2xl overflow-hidden rounded-3xl border-[var(--border-strong)] p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
              <Star className="h-3.5 w-3.5 fill-current" />
              <span>Kişiselleştirme</span>
            </div>
            <h2 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              Favori Takımını Seç
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Ana sayfa ve takım kısayolun seçimine göre kişiselleştirilir. Tercihin
              tarayıcında saklanır.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-1">
          {SPORT_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSport(f.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                sport === f.id
                  ? "bg-[var(--primary)] text-[var(--on-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid max-h-[52vh] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {filtered.map((team) => {
            const isSelected = activeSlug === team.slug;
            return (
              <div
                key={team.slug}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition-all ${
                  isSelected
                    ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                    : "border-[var(--border)] bg-[var(--surface-elevated)]/70 hover:border-[var(--border-strong)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setFavorite(isSelected ? null : team.slug);
                    onClose();
                  }}
                  className="flex flex-1 items-center gap-3 text-left cursor-pointer"
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold uppercase text-white shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, ${team.primaryColor}, ${team.secondaryColor})`,
                      textShadow: "0 1px 4px rgba(0,0,0,0.75)",
                    }}
                  >
                    {team.short}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {team.name}
                    </p>
                    <div className="mt-0.5">
                      <SportBadge sport={team.sport} compact />
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1.5">
                  {isSelected && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--on-primary)]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <Link
                    href={`/takim/${team.slug}`}
                    onClick={onClose}
                    className="rounded-lg border border-[var(--border)] px-2 py-1 text-[10px] font-bold uppercase text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                  >
                    Sayfa
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <Link
            href="/takim"
            onClick={onClose}
            className="text-xs font-semibold text-[var(--secondary)] hover:underline"
          >
            Tüm takımları gör →
          </Link>
          {activeSlug && (
            <button
              type="button"
              onClick={() => {
                setFavorite(null);
                onClose();
              }}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
            >
              Seçimi temizle
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
