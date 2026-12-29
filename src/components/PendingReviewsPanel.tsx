"use client";

import { CheckCircle2, EyeOff, ExternalLink, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { SupabaseAuthSession } from "@/lib/supabase";
import type { Sport } from "@/lib/types";
import { SportBadge } from "./SportBadge";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export interface EditableLiveArticle {
  slug: string;
  title: string;
  summary: string;
  content: string[];
  sport: Sport;
  category: string;
  league: string;
  cover_url: string | null;
  cover_alt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  focus_keyword: string | null;
  source_url: string | null;
  status: "draft" | "published";
}

interface ArticleRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  sport: Sport;
  category: string;
  author: string;
  status: "draft" | "published";
  needs_review: boolean;
  created_at: string;
}

export function PendingReviewsPanel({
  authSession,
  onNotify,
  onEditLive,
  onLiveRemoved,
}: {
  authSession: SupabaseAuthSession;
  onNotify: (msg: string, kind?: "ok" | "error") => void;
  onEditLive: (art: EditableLiveArticle) => void;
  onLiveRemoved?: (slug: string, action: "deleted" | "unpublished") => void;
}) {
  const [view, setView] = useState<"published" | "draft">("published");
  const [drafts, setDrafts] = useState<ArticleRow[]>([]);
  const [published, setPublished] = useState<ArticleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const loadAll = () => {
    setLoading(true);
    fetch(
      `${SUPABASE_URL}/rest/v1/articles?select=id,slug,title,summary,sport,category,author,status,needs_review,created_at&order=created_at.desc&limit=50`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
        },
        cache: "no-store",
      }
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? (data as ArticleRow[]) : [];
        setDrafts(list.filter((r) => r.status === "draft"));
        setPublished(list.filter((r) => r.status === "published"));
      })
      .catch(() => {
        setDrafts([]);
        setPublished([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    fetch(
      `${SUPABASE_URL}/rest/v1/articles?select=id,slug,title,summary,sport,category,author,status,needs_review,created_at&order=created_at.desc&limit=50`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
        },
        cache: "no-store",
      }
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? (data as ArticleRow[]) : [];
        setDrafts(list.filter((r) => r.status === "draft"));
        setPublished(list.filter((r) => r.status === "published"));
      })
      .catch(() => {
        if (!active) return;
        setDrafts([]);
        setPublished([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authSession.access_token]);

  const handleLoadForEdit = async (row: ArticleRow) => {
    setBusyId(row.id);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?id=eq.${row.id}&select=slug,title,summary,content,sport,category,league,cover_url,cover_alt,meta_title,meta_description,focus_keyword,source_url,status&limit=1`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authSession.access_token}`,
          },
          cache: "no-store",
        }
      );
      if (!res.ok) {
        onNotify(`Haber yüklenemedi (${res.status})`, "error");
        return;
      }
      const list = (await res.json()) as EditableLiveArticle[];
      if (!list[0]) {
        onNotify("Haber bulunamadı.", "error");
        return;
      }
      onEditLive(list[0]);
      onNotify(`"${row.title}" editöre alındı — düzenleyip güncelleyebilirsin.`);
    } catch {
      onNotify("Haber yüklenirken bağlantı hatası.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleSetStatus = async (row: ArticleRow, nextStatus: "draft" | "published") => {
    setBusyId(row.id);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?id=eq.${row.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authSession.access_token}`,
          },
          body: JSON.stringify(
            nextStatus === "published"
              ? {
                  status: "published",
                  needs_review: false,
                  published_at: new Date().toISOString(),
                }
              : {
                  status: "draft",
                  needs_review: false,
                }
          ),
        }
      );
      if (!res.ok) {
        onNotify(`İşlem hatası (${res.status})`, "error");
        return;
      }
      if (nextStatus === "published") {
        setDrafts((prev) => prev.filter((r) => r.id !== row.id));
        setPublished((prev) => [{ ...row, status: "published", needs_review: false }, ...prev]);
        setStatusNote(`"${row.title}" yayına alındı (en geç 30 sn içinde sitede görünür).`);
        onNotify(`"${row.title}" onaylandı ve canlı yayına alındı!`);
      } else {
        setPublished((prev) => prev.filter((r) => r.id !== row.id));
        setDrafts((prev) => [{ ...row, status: "draft", needs_review: false }, ...prev]);
        onLiveRemoved?.(row.slug, "unpublished");
        setStatusNote(`"${row.title}" yayından kaldırıldı → Taslaklar sekmesine taşındı (site önbelleği 30 sn içinde yenilenir).`);
        onNotify(`"${row.title}" yayından kaldırıldı (taslağa çekildi).`);
      }
    } catch {
      onNotify("Bağlantı hatası.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (row: ArticleRow) => {
    const confirmed = window.confirm(
      `"${row.title}" haberini veritabanından kalıcı olarak silmek istediğine emin misin?`
    );
    if (!confirmed) return;

    setBusyId(row.id);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?id=eq.${row.id}`,
        {
          method: "DELETE",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authSession.access_token}`,
            Prefer: "return=representation",
          },
        }
      );
      if (!res.ok) {
        onNotify(`Silme hatası (${res.status})`, "error");
        return;
      }
      setDrafts((prev) => prev.filter((r) => r.id !== row.id));
      setPublished((prev) => prev.filter((r) => r.id !== row.id));
      onLiveRemoved?.(row.slug, "deleted");
      setStatusNote(`"${row.title}" kalıcı olarak silindi (site en geç 30 sn içinde güncellenir).`);
      onNotify(`"${row.title}" kalıcı olarak silindi.`);
    } catch {
      onNotify("Silme sırasında bağlantı hatası.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const rows = view === "draft" ? drafts : published;

  return (
    <section className="surface-card rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-1">
          <button
            type="button"
            onClick={() => setView("published")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
              view === "published"
                ? "bg-[var(--primary)] text-[var(--on-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Yayındakiler ({published.length})
          </button>
          <button
            type="button"
            onClick={() => setView("draft")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
              view === "draft"
                ? "bg-[var(--primary)] text-[var(--on-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Taslaklar ({drafts.length})
          </button>
        </div>

        <button
          type="button"
          onClick={loadAll}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 text-[10px] font-bold text-[var(--text-secondary)] hover:text-[var(--primary)] cursor-pointer"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          <span>Yenile</span>
        </button>
      </div>

      {statusNote && (
        <p className="mt-3 rounded-xl border border-[var(--primary)]/35 bg-[var(--primary-soft)] px-3 py-2 text-[11px] font-semibold text-[var(--primary)]">
          {statusNote}
        </p>
      )}

      {loading ? (
        <p className="mt-3 text-xs text-[var(--text-muted)]">Yükleniyor...</p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-xs text-[var(--text-muted)]">
          {view === "draft"
            ? "Onay bekleyen editör taslağı yok."
            : "Henüz canlıda haber yok."}
        </p>
      ) : (
        <div className="mt-3 max-h-96 space-y-2.5 overflow-y-auto pr-1">
          {rows.map((row) => (
            <div
              key={row.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <SportBadge sport={row.sport} compact />
                  {row.status === "published" ? (
                    <span className="rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--primary)]">
                      Canlı
                    </span>
                  ) : row.needs_review ? (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-500">
                      Onay Bekliyor
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      Taslak
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-semibold text-[var(--text-muted)] truncate max-w-[140px]">
                  {row.author}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-bold text-[var(--text-primary)] line-clamp-2">
                {row.title}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => void handleLoadForEdit(row)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-2 py-1 text-[10px] font-bold text-[var(--text-primary)] hover:border-[var(--primary)] hover:text-[var(--primary)] disabled:opacity-50 cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Düzenle</span>
                </button>
                {row.status === "draft" ? (
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => void handleSetStatus(row, "published")}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-2.5 py-1 text-[10px] font-extrabold text-[var(--on-primary)] disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    <span>{busyId === row.id ? "..." : "Onayla & Yayınla"}</span>
                  </button>
                ) : (
                  <>
                    <a
                      href={`/haber/${row.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 text-[10px] font-bold text-[var(--secondary)] hover:border-[var(--secondary)]"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Gör</span>
                    </a>
                    <button
                      type="button"
                      disabled={busyId === row.id}
                      onClick={() => void handleSetStatus(row, "draft")}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-500 disabled:opacity-50 cursor-pointer"
                    >
                      <EyeOff className="h-3 w-3" />
                      <span>{busyId === row.id ? "..." : "Kaldır"}</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => void handleDelete(row)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 text-[10px] font-bold text-[var(--text-muted)] hover:border-rose-500/40 hover:text-rose-500 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Sil</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
