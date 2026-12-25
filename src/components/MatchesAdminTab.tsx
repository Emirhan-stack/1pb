"use client";

import { Plus, RefreshCw, Trophy } from "lucide-react";
import { useState } from "react";
import type { SupabaseAuthSession } from "@/lib/supabase";
import type { Sport } from "@/lib/types";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function MatchesAdminTab({
  authSession,
  onNotify,
}: {
  authSession: SupabaseAuthSession;
  onNotify: (msg: string, kind?: "ok" | "error") => void;
}) {
  const [league, setLeague] = useState("Türkiye Kupası");
  const [sport, setSport] = useState<Sport>("futbol");
  const [round, setRound] = useState("Grup / Eleme");
  const [homeName, setHomeName] = useState("");
  const [homeShort, setHomeShort] = useState("");
  const [awayName, setAwayName] = useState("");
  const [awayShort, setAwayShort] = useState("");
  const [homeScore, setHomeScore] = useState("");
  const [awayScore, setAwayScore] = useState("");
  const [status, setStatus] = useState<"upcoming" | "live" | "finished">("upcoming");
  const [timeLabel, setTimeLabel] = useState("20:30");
  const [venue, setVenue] = useState("");
  const [saving, setSaving] = useState(false);
  const [syncingKey, setSyncingKey] = useState<string | null>(null);

  const runSync = async (key: string, query: string, label: string) => {
    setSyncingKey(key);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/functions/v1/sync-scores${query}`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authSession.access_token}`,
          },
        }
      );
      const json = (await res.json()) as {
        ok?: boolean;
        matchesUpdated?: number;
        standingsUpdated?: number;
        scorersUpdated?: number;
        teamsUpdated?: number;
        matchesError?: string | null;
        error?: string | null;
      };
      if (!res.ok || json.ok === false) {
        onNotify(`${label} hatası: ${json.error || res.status}`, "error");
      } else {
        const parts: string[] = [];
        if (typeof json.matchesUpdated === "number")
          parts.push(`${json.matchesUpdated} maç`);
        if (typeof json.standingsUpdated === "number")
          parts.push(`${json.standingsUpdated} puan`);
        if (typeof json.scorersUpdated === "number")
          parts.push(`${json.scorersUpdated} gol kralı`);
        if (typeof json.teamsUpdated === "number")
          parts.push(`${json.teamsUpdated} takım/kadro`);
        onNotify(
          `${label} tamamlandı: ${parts.join(", ") || "güncellendi"}${
            json.matchesError ? ` (Not: ${json.matchesError})` : ""
          }`
        );
      }
    } catch {
      onNotify(`${label} sırasında bağlantı hatası.`, "error");
    } finally {
      setSyncingKey(null);
    }
  };

  const makeCode = (name: string) =>
    name.trim().slice(0, 3).toLocaleUpperCase("tr-TR") || "TKM";

  const handleSaveMatch = async () => {
    if (!homeName.trim() || !awayName.trim()) {
      onNotify("Ev sahibi ve deplasman takımı gerekli.", "error");
      return;
    }

    setSaving(true);
    try {
      const hCode = (homeShort.trim() || makeCode(homeName)).toUpperCase();
      const aCode = (awayShort.trim() || makeCode(awayName)).toUpperCase();
      const externalId = `manual-${league
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")}-${hCode}-${aCode}`.toLowerCase();

      const payload = {
        external_id: externalId,
        sport,
        league: league.trim() || "Türkiye Kupası",
        home_name: homeName.trim(),
        home_short: hCode,
        away_name: awayName.trim(),
        away_short: aCode,
        home_score: homeScore === "" ? null : Number(homeScore),
        away_score: awayScore === "" ? null : Number(awayScore),
        status,
        time_label: status === "finished" ? "MS" : timeLabel.trim() || "20:00",
        venue: venue.trim() || null,
        extra_info: round.trim() || null,
        kickoff_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/matches?on_conflict=external_id`,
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
        onNotify(`Maç kayıt hatası (${res.status}): ${body.slice(0, 100)}`, "error");
      } else {
        onNotify(`${homeName} - ${awayName} (${league}) canlı Supabase'e kaydedildi!`);
        setHomeName("");
        setHomeShort("");
        setAwayName("");
        setAwayShort("");
        setHomeScore("");
        setAwayScore("");
        setVenue("");
      }
    } catch {
      onNotify("Bağlantı hatası oluştu.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1-Click Live Sync Panel */}
      <section className="surface-card rounded-2xl p-6">
        <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
          Tek Tık Canlı Veri Çek (football-data.org)
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Ücretsiz limit dakikada 10 istek olduğu için aralarında birkaç saniye
          bekleyerek bas.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { key: "all", query: "", label: "Maçlar + 5 Lig Puan" },
            { key: "scorers", query: "?part=scorers", label: "6 Lig Gol Krallığı" },
            { key: "PL", query: "?part=teams&league=PL", label: "Premier Lig Takım/Kadro" },
            { key: "PD", query: "?part=teams&league=PD", label: "La Liga Takım/Kadro" },
            { key: "SA", query: "?part=teams&league=SA", label: "Serie A Takım/Kadro" },
            { key: "BL1", query: "?part=teams&league=BL1", label: "Bundesliga Takım/Kadro" },
            { key: "FL1", query: "?part=teams&league=FL1", label: "Ligue 1 Takım/Kadro" },
          ].map((btn) => (
            <button
              key={btn.key}
              type="button"
              disabled={syncingKey !== null}
              onClick={() => void runSync(btn.key, btn.query, btn.label)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  syncingKey === btn.key ? "animate-spin text-[var(--primary)]" : ""
                }`}
              />
              <span>{syncingKey === btn.key ? "Çekiliyor..." : btn.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="surface-card space-y-5 rounded-2xl p-6">
      <div>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <Trophy className="h-3.5 w-3.5" />
          <span>Türkiye Kupası · Süper Lig · Diğer Branşlar</span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
          Maç / Skor Ekle veya Güncelle
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Eklediğin <strong>Türkiye Kupası</strong> maçları doğrudan{" "}
          <code>/turkiye-kupasi</code>, <code>/maclar</code> ve üst skor şeridinde
          yayınlanır.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
            Turnuva / Lig
          </label>
          <select
            value={league}
            onChange={(e) => setLeague(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option>Türkiye Kupası</option>
            <option>Süper Lig</option>
            <option>Basketbol Süper Ligi</option>
            <option>EuroLeague</option>
            <option>Sultanlar Ligi</option>
            <option>Efeler Ligi</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
            Branş
          </label>
          <select
            value={sport}
            onChange={(e) => setSport(e.target.value as Sport)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="futbol">Futbol</option>
            <option value="basketbol">Basketbol</option>
            <option value="voleybol">Voleybol</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
            Tur / Hafta
          </label>
          <input
            type="text"
            value={round}
            onChange={(e) => setRound(e.target.value)}
            placeholder="Örn. 5. Tur / Çeyrek Final"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid grid-cols-[1fr_76px_68px] gap-2">
          <input
            type="text"
            value={homeName}
            onChange={(e) => setHomeName(e.target.value)}
            placeholder="Ev sahibi (ör. Fenerbahçe)"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={homeShort}
            onChange={(e) => setHomeShort(e.target.value)}
            placeholder="FB"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-2 text-center font-mono text-xs uppercase text-[var(--text-primary)]"
          />
          <input
            type="number"
            value={homeScore}
            onChange={(e) => setHomeScore(e.target.value)}
            placeholder="Skor"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-2 text-center font-mono text-xs text-[var(--text-primary)]"
          />
        </div>

        <div className="grid grid-cols-[1fr_76px_68px] gap-2">
          <input
            type="text"
            value={awayName}
            onChange={(e) => setAwayName(e.target.value)}
            placeholder="Deplasman (ör. Galatasaray)"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
          <input
            type="text"
            value={awayShort}
            onChange={(e) => setAwayShort(e.target.value)}
            placeholder="GS"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-2 text-center font-mono text-xs uppercase text-[var(--text-primary)]"
          />
          <input
            type="number"
            value={awayScore}
            onChange={(e) => setAwayScore(e.target.value)}
            placeholder="Skor"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-2 text-center font-mono text-xs text-[var(--text-primary)]"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as "upcoming" | "live" | "finished")
          }
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
        >
          <option value="upcoming">Yaklaşan</option>
          <option value="live">Canlı</option>
          <option value="finished">Bitti (MS)</option>
        </select>
        <input
          type="text"
          value={timeLabel}
          onChange={(e) => setTimeLabel(e.target.value)}
          placeholder="Saat veya Dk (ör. 20:30 / 67')"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
        />
        <input
          type="text"
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          placeholder="Stadyum / Salon (opsiyonel)"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
        />
      </div>

      <button
        type="button"
        onClick={() => void handleSaveMatch()}
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer disabled:opacity-60"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{saving ? "Kaydediliyor..." : "Supabase'e Kaydet"}</span>
      </button>
    </section>
    </div>
  );
}
