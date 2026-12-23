"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { STANDINGS_BY_SPORT } from "@/data/matches";
import type { SupabaseAuthSession } from "@/lib/supabase";
import type { Sport } from "@/lib/types";

interface EditableStanding {
  rank: number;
  team_name: string;
  team_short: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  diff: string;
  points: number;
}

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

const LEAGUE_OPTIONS: { sport: Sport; league: string; label: string }[] = [
  { sport: "futbol", league: "Trendyol Süper Lig", label: "Süper Lig" },
  {
    sport: "basketbol",
    league: "Basketbol Süper Ligi",
    label: "Basketbol Süper Ligi",
  },
  {
    sport: "voleybol",
    league: "Vodafone Sultanlar Ligi",
    label: "Sultanlar Ligi",
  },
];

function initialRowsFor(sport: Sport): EditableStanding[] {
  return STANDINGS_BY_SPORT[sport].rows.map((r) => ({
    rank: r.rank,
    team_name: r.team,
    team_short: r.short,
    played: r.played,
    won: r.won,
    drawn: r.drawn ?? 0,
    lost: r.lost,
    diff: r.diff,
    points: r.points,
  }));
}

export function StandingsAdminTab({
  authSession,
  onNotify,
}: {
  authSession: SupabaseAuthSession | null;
  onNotify: (msg: string, kind?: "ok" | "error") => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [rows, setRows] = useState<EditableStanding[]>(initialRowsFor("futbol"));
  const [saving, setSaving] = useState(false);

  const selected = LEAGUE_OPTIONS[selectedIdx];
  const hasDraw = selected.sport === "futbol";

  const handleSwitchLeague = (idx: number) => {
    setSelectedIdx(idx);
    setRows(initialRowsFor(LEAGUE_OPTIONS[idx].sport));
  };

  const updateRow = (
    index: number,
    field: keyof EditableStanding,
    value: string | number
  ) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const handleSave = async () => {
    if (!authSession) {
      onNotify("Kaydetmek için önce yukarıdan Admin Girişi yap.", "error");
      return;
    }
    if (authSession.user.app_metadata?.role !== "admin") {
      onNotify("Bu hesapta admin yetkisi yok.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = rows.map((r, i) => ({
        sport: selected.sport,
        league: selected.league,
        season: "2026-27",
        rank: Number(r.rank) || i + 1,
        team_name: r.team_name.trim(),
        team_short: r.team_short.trim().toUpperCase(),
        played: Number(r.played) || 0,
        won: Number(r.won) || 0,
        drawn: hasDraw ? Number(r.drawn) || 0 : null,
        lost: Number(r.lost) || 0,
        diff: r.diff.trim() || "0",
        points: Number(r.points) || 0,
        updated_at: new Date().toISOString(),
      }));

      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/standings?on_conflict=sport,league,season,team_short`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authSession.access_token}`,
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        onNotify(`Kayıt hatası (${res.status}): ${body.slice(0, 100)}`, "error");
      } else {
        onNotify(`${selected.league} puan durumu Supabase'e kaydedildi!`);
      }
    } catch {
      onNotify("Bağlantı hatası oluştu.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="surface-card rounded-2xl p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            Puan Durumu Güncelle (Supabase)
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Ücretsiz API&apos;lerde olmayan Süper Lig, BSL ve Sultanlar Ligi
            tablolarını buradan tek tıkla güncelle.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? "Kaydediliyor..." : "Supabase'e Kaydet"}</span>
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {LEAGUE_OPTIONS.map((opt, idx) => (
          <button
            key={opt.league}
            type="button"
            onClick={() => handleSwitchLeague(idx)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              selectedIdx === idx
                ? "bg-[var(--secondary)] text-[#05080D]"
                : "border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="py-2 pr-2">#</th>
              <th className="py-2 px-2">Takım</th>
              <th className="py-2 px-2">Kod</th>
              <th className="py-2 px-2">O</th>
              <th className="py-2 px-2">G</th>
              {hasDraw && <th className="py-2 px-2">B</th>}
              <th className="py-2 px-2">M</th>
              <th className="py-2 px-2">Av</th>
              <th className="py-2 px-2">Puan</th>
              <th className="py-2 pl-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/60">
            {rows.map((r, i) => (
              <tr key={`${r.team_short}-${i}`}>
                <td className="py-1.5 pr-2">
                  <input
                    type="number"
                    value={r.rank}
                    onChange={(e) => updateRow(i, "rank", Number(e.target.value))}
                    className="w-12 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-mono"
                  />
                </td>
                <td className="py-1.5 px-2">
                  <input
                    type="text"
                    value={r.team_name}
                    onChange={(e) => updateRow(i, "team_name", e.target.value)}
                    className="w-36 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-semibold"
                  />
                </td>
                <td className="py-1.5 px-2">
                  <input
                    type="text"
                    value={r.team_short}
                    onChange={(e) => updateRow(i, "team_short", e.target.value)}
                    className="w-14 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-mono uppercase"
                  />
                </td>
                <td className="py-1.5 px-2">
                  <input
                    type="number"
                    value={r.played}
                    onChange={(e) => updateRow(i, "played", Number(e.target.value))}
                    className="w-12 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-mono"
                  />
                </td>
                <td className="py-1.5 px-2">
                  <input
                    type="number"
                    value={r.won}
                    onChange={(e) => updateRow(i, "won", Number(e.target.value))}
                    className="w-12 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-mono"
                  />
                </td>
                {hasDraw && (
                  <td className="py-1.5 px-2">
                    <input
                      type="number"
                      value={r.drawn}
                      onChange={(e) => updateRow(i, "drawn", Number(e.target.value))}
                      className="w-12 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-mono"
                    />
                  </td>
                )}
                <td className="py-1.5 px-2">
                  <input
                    type="number"
                    value={r.lost}
                    onChange={(e) => updateRow(i, "lost", Number(e.target.value))}
                    className="w-12 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-mono"
                  />
                </td>
                <td className="py-1.5 px-2">
                  <input
                    type="text"
                    value={r.diff}
                    onChange={(e) => updateRow(i, "diff", e.target.value)}
                    className="w-16 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-mono"
                  />
                </td>
                <td className="py-1.5 px-2">
                  <input
                    type="number"
                    value={r.points}
                    onChange={(e) => updateRow(i, "points", Number(e.target.value))}
                    className="w-14 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-1 font-mono font-bold text-[var(--primary)]"
                  />
                </td>
                <td className="py-1.5 pl-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRows((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                    aria-label="Satırı sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={() =>
          setRows((prev) => [
            ...prev,
            {
              rank: prev.length + 1,
              team_name: "Yeni Takım",
              team_short: `T${prev.length + 1}`,
              played: 0,
              won: 0,
              drawn: 0,
              lost: 0,
              diff: "0",
              points: 0,
            },
          ])
        }
        className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Takım Ekle</span>
      </button>
    </section>
  );
}
