"use client";

import { Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { SupabaseAuthSession } from "@/lib/supabase";
import type { Sport } from "@/lib/types";
import { SportBadge } from "./SportBadge";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

interface TransferRow {
  id: string;
  player: string;
  position: string;
  sport: Sport;
  from_club: string;
  to_club: string;
  status: "soylenti" | "gorusme" | "resmi";
  reliability: number;
  fee: string | null;
  note: string | null;
}

export function TransferAdminTab({
  authSession,
  onNotify,
}: {
  authSession: SupabaseAuthSession;
  onNotify: (msg: string, kind?: "ok" | "error") => void;
}) {
  const [rows, setRows] = useState<TransferRow[]>([]);
  const [player, setPlayer] = useState("");
  const [position, setPosition] = useState("Orta Saha");
  const [sport, setSport] = useState<Sport>("futbol");
  const [fromClub, setFromClub] = useState("");
  const [toClub, setToClub] = useState("");
  const [fee, setFee] = useState("");
  const [status, setStatus] = useState<TransferRow["status"]>("gorusme");
  const [reliability, setReliability] = useState(65);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadRows = useCallback(async () => {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/transfers?select=id,player,position,sport,from_club,to_club,status,reliability,fee,note&order=updated_at.desc&limit=30`,
        { headers: { apikey: SUPABASE_ANON_KEY } }
      );
      if (res.ok) setRows((await res.json()) as TransferRow[]);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(
      `${SUPABASE_URL}/rest/v1/transfers?select=id,player,position,sport,from_club,to_club,status,reliability,fee,note&order=updated_at.desc&limit=30`,
      { headers: { apikey: SUPABASE_ANON_KEY } }
    )
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setRows(data as TransferRow[]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleAdd = async () => {
    if (!player.trim() || !toClub.trim()) {
      onNotify("Oyuncu adı ve hedef kulüp gerekli.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/transfers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          player: player.trim(),
          position: position.trim() || "Mevki",
          sport,
          from_club: fromClub.trim() || "Serbest / Belirsiz",
          to_club: toClub.trim(),
          fee: fee.trim() || null,
          status,
          reliability,
          note: note.trim() || null,
          updated_at: new Date().toISOString(),
        }),
      });
      if (!res.ok) {
        onNotify(`Transfer kayıt hatası (${res.status})`, "error");
      } else {
        setPlayer("");
        setFromClub("");
        setToClub("");
        setFee("");
        setNote("");
        onNotify("Transfer kartı canlı Supabase'e eklendi!");
        await loadRows();
      }
    } catch {
      onNotify("Bağlantı hatası.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/transfers?id=eq.${id}`, {
        method: "DELETE",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
        },
      });
      if (res.ok) {
        setRows((prev) => prev.filter((r) => r.id !== id));
        onNotify("Transfer kartı silindi.");
      }
    } catch {
      onNotify("Silme hatası.", "error");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="surface-card space-y-4 rounded-2xl p-6">
        <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
          Transfer Kartı Ekle (Canlı Supabase)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={player}
            onChange={(e) => setPlayer(e.target.value)}
            placeholder="Oyuncu adı"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="Mevki"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={fromClub}
            onChange={(e) => setFromClub(e.target.value)}
            placeholder="Geldiği kulüp"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={toClub}
            onChange={(e) => setToClub(e.target.value)}
            placeholder="Hedef kulüp"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            value={sport}
            onChange={(e) => setSport(e.target.value as Sport)}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="futbol">Futbol</option>
            <option value="basketbol">Basketbol</option>
            <option value="voleybol">Voleybol</option>
          </select>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as TransferRow["status"])
            }
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="soylenti">Söylenti</option>
            <option value="gorusme">Görüşme</option>
            <option value="resmi">Resmi</option>
          </select>
          <input
            type="text"
            value={fee}
            onChange={(e) => setFee(e.target.value)}
            placeholder="Bedel (ör. €10M)"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Kısa not (opsiyonel)"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs text-[var(--text-primary)]"
        />
        <div>
          <label className="mb-1 flex justify-between text-xs font-bold text-[var(--text-secondary)]">
            <span>Güvenilirlik</span>
            <span className="font-mono text-[var(--primary)]">%{reliability}</span>
          </label>
          <input
            type="range"
            min={10}
            max={100}
            value={reliability}
            onChange={(e) => setReliability(Number(e.target.value))}
            className="w-full accent-[#54F514]"
          />
        </div>
        <button
          type="button"
          onClick={() => void handleAdd()}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{saving ? "Kaydediliyor..." : "Canlı Radara Ekle"}</span>
        </button>
      </section>

      <section className="surface-card rounded-2xl p-6">
        <h3 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
          Yayındaki Transfer Kartları ({rows.length})
        </h3>
        <div className="mt-4 space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
          {rows.map((tr) => (
            <div
              key={tr.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 text-xs"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <SportBadge sport={tr.sport} compact />
                  <span className="font-bold text-[var(--text-primary)] truncate">
                    {tr.player} · %{tr.reliability}
                  </span>
                </div>
                <p className="mt-0.5 text-[var(--text-muted)] truncate">
                  {tr.from_club} → {tr.to_club} ({tr.status})
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(tr.id)}
                className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                aria-label="Sil"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
