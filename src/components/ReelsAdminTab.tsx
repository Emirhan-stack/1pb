"use client";

import { ExternalLink, Play, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { SupabaseAuthSession } from "@/lib/supabase";
import type { Sport } from "@/lib/types";
import { SportBadge } from "./SportBadge";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

interface ReelRow {
  id: string;
  title: string;
  sport: Sport;
  platform: "instagram" | "youtube";
  url: string;
  thumbnail_url: string | null;
  duration_label: string | null;
  tag: string | null;
}

function detectVideoFromUrl(rawUrl: string): {
  platform: "instagram" | "youtube" | null;
  youtubeId: string | null;
  thumbnailUrl: string | null;
  tag: string;
} {
  const url = rawUrl.trim();
  if (!url) return { platform: null, youtubeId: null, thumbnailUrl: null, tag: "REELS" };

  // YouTube / Shorts / youtu.be
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  if (ytMatch || url.toLowerCase().includes("youtube.com") || url.toLowerCase().includes("youtu.be")) {
    const id = ytMatch?.[1] ?? null;
    return {
      platform: "youtube",
      youtubeId: id,
      thumbnailUrl: id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null,
      tag: url.toLowerCase().includes("/shorts/") ? "SHORTS" : "VİDEO",
    };
  }

  // Instagram Reels / Post
  if (url.toLowerCase().includes("instagram.com")) {
    return {
      platform: "instagram",
      youtubeId: null,
      thumbnailUrl: null,
      tag: url.toLowerCase().includes("/reel/") ? "REELS" : "INSTAGRAM",
    };
  }

  return { platform: null, youtubeId: null, thumbnailUrl: null, tag: "VİDEO" };
}

export function ReelsAdminTab({
  authSession,
  onNotify,
}: {
  authSession: SupabaseAuthSession;
  onNotify: (msg: string, kind?: "ok" | "error") => void;
}) {
  const [rows, setRows] = useState<ReelRow[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [sport, setSport] = useState<Sport>("futbol");
  const [duration, setDuration] = useState("0:55");
  const [saving, setSaving] = useState(false);

  const detected = detectVideoFromUrl(url);

  const loadRows = useCallback(async () => {
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/reels?select=id,title,sport,platform,url,thumbnail_url,duration_label,tag&order=published_at.desc&limit=20`,
        { headers: { apikey: SUPABASE_ANON_KEY } }
      );
      if (res.ok) {
        setRows((await res.json()) as ReelRow[]);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(
      `${SUPABASE_URL}/rest/v1/reels?select=id,title,sport,platform,url,thumbnail_url,duration_label,tag&order=published_at.desc&limit=20`,
      { headers: { apikey: SUPABASE_ANON_KEY } }
    )
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setRows(data as ReelRow[]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleAdd = async () => {
    if (!title.trim() || !url.trim()) {
      onNotify("Başlık ve video linki gerekli.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/reels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          title: title.trim(),
          url: url.trim(),
          sport,
          platform: detected.platform ?? "instagram",
          thumbnail_url: detected.thumbnailUrl,
          duration_label: duration.trim() || "0:45",
          tag: detected.tag,
          views_label: "Yeni",
          featured: true,
        }),
      });
      if (!res.ok) {
        onNotify(`Video kayıt hatası (${res.status})`, "error");
      } else {
        setTitle("");
        setUrl("");
        onNotify("Video canlı Supabase Reels vitrinine eklendi!");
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
      const res = await fetch(`${SUPABASE_URL}/rest/v1/reels?id=eq.${id}`, {
        method: "DELETE",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
        },
      });
      if (res.ok) {
        setRows((prev) => prev.filter((r) => r.id !== id));
        onNotify("Video kaldırıldı.");
      }
    } catch {
      onNotify("Silme hatası.", "error");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="surface-card space-y-4 rounded-2xl p-6">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            Reels / Shorts Ekle (Otomatik Tanıma)
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Linki yapıştırdığında Instagram veya YouTube Shorts otomatik algılanır;
            YouTube linklerinde kapak görseli de otomatik çekilir.
          </p>
        </div>

        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Instagram Reels veya YouTube Shorts linki yapıştır..."
          className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
        />

        {detected.platform && (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--primary)]/35 bg-[var(--primary-soft)] p-3">
            {detected.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={detected.thumbnailUrl}
                alt="Video önizleme"
                className="h-14 w-20 rounded-lg object-cover border border-white/15"
              />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-black/40 text-white">
                <Play className="h-5 w-5" />
              </span>
            )}
            <div className="text-xs">
              <p className="font-bold text-[var(--primary)]">
                Otomatik Algılandı: {detected.platform === "youtube" ? "YouTube" : "Instagram"} ({detected.tag})
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                {detected.thumbnailUrl
                  ? "Kapak görseli YouTube'dan otomatik alındı."
                  : "Instagram videoları markalı dikey kartla gösterilir."}
              </p>
            </div>
          </div>
        )}

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Video başlığı"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)]"
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={sport}
            onChange={(e) => setSport(e.target.value as Sport)}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value="futbol">Futbol</option>
            <option value="basketbol">Basketbol</option>
            <option value="voleybol">Voleybol</option>
          </select>
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="Süre (ör. 0:55)"
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
          />
        </div>

        <button
          type="button"
          onClick={() => void handleAdd()}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{saving ? "Ekleniyor..." : "Canlı Vitrine Ekle"}</span>
        </button>
      </section>

      <section className="surface-card rounded-2xl p-6">
        <h3 className="font-display text-xl font-extrabold uppercase text-[var(--text-primary)]">
          Yayındaki Videolar ({rows.length})
        </h3>
        <div className="mt-4 space-y-2.5">
          {rows.map((rl) => (
            <div
              key={rl.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {rl.thumbnail_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={rl.thumbnail_url}
                    alt=""
                    className="h-10 w-14 shrink-0 rounded object-cover"
                  />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <SportBadge sport={rl.sport} compact />
                    <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      {rl.tag || rl.platform}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-bold text-[var(--text-primary)]">
                    {rl.title}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={rl.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--text-muted)] hover:text-[var(--secondary)]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => void handleDelete(rl.id)}
                  className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                  aria-label="Videoyu sil"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
