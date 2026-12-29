"use client";

import { CheckCircle2, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { SupabaseAuthSession } from "@/lib/supabase";
import type { Sport } from "@/lib/types";
import { SportBadge } from "./SportBadge";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

interface PendingArticleRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  sport: Sport;
  category: string;
  author: string;
  needs_review: boolean;
  created_at: string;
}

export function PendingReviewsPanel({
  authSession,
  onNotify,
}: {
  authSession: SupabaseAuthSession;
  onNotify: (msg: string, kind?: "ok" | "error") => void;
}) {
  const [rows, setRows] = useState<PendingArticleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadDrafts = () => {
    setLoading(true);
    fetch(
      `${SUPABASE_URL}/rest/v1/articles?select=id,slug,title,summary,sport,category,author,needs_review,created_at&status=eq.draft&order=needs_review.desc,created_at.desc&limit=25`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
        },
      }
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setRows(Array.isArray(data) ? (data as PendingArticleRow[]) : []);
      })
      .catch(() => {
        setRows([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    fetch(
      `${SUPABASE_URL}/rest/v1/articles?select=id,slug,title,summary,sport,category,author,needs_review,created_at&status=eq.draft&order=needs_review.desc,created_at.desc&limit=25`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
        },
      }
    )
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active) setRows(Array.isArray(data) ? (data as PendingArticleRow[]) : []);
      })
      .catch(() => {
        if (active) setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authSession.access_token]);

  const handleApprove = async (row: PendingArticleRow) => {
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
          body: JSON.stringify({
            status: "published",
            needs_review: false,
            published_at: new Date().toISOString(),
          }),
        }
      );
      if (!res.ok) {
        onNotify(`Onay hatası (${res.status})`, "error");
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      onNotify(`"${row.title}" onaylandı ve canlı yayına alındı!`);
    } catch {
      onNotify("Onay sırasında bağlantı hatası.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (row: PendingArticleRow) => {
    setBusyId(row.id);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/articles?id=eq.${row.id}`,
        {
          method: "DELETE",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authSession.access_token}`,
          },
        }
      );
      if (!res.ok) {
        onNotify(`Silme hatası (${res.status})`, "error");
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      onNotify("Taslak silindi.");
    } catch {
      onNotify("Silme sırasında bağlantı hatası.", "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="surface-card rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-xl font-extrabold uppercase tracking-wide text-[var(--text-primary)]">
          Onay Bekleyen Editör Taslakları ({rows.length})
        </h3>
        <button
          type="button"
          onClick={loadDrafts}
          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 text-[10px] font-bold text-[var(--text-secondary)] hover:text-[var(--primary)] cursor-pointer"
        >
          <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
          <span>Yenile</span>
        </button>
      </div>

      {loading ? (
        <p className="mt-3 text-xs text-[var(--text-muted)]">Yükleniyor...</p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-xs text-[var(--text-muted)]">
          Şu an onay bekleyen editör taslağı yok.
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {rows.map((row) => (
            <div
              key={row.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <SportBadge sport={row.sport} compact />
                  {row.needs_review && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-500">
                      Onay Bekliyor
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                  Yazar: {row.author}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-bold text-[var(--text-primary)]">
                {row.title}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                {row.summary}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => void handleApprove(row)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary)] px-2.5 py-1 text-[10px] font-extrabold text-[var(--on-primary)] disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  <span>{busyId === row.id ? "İşleniyor..." : "Onayla & Yayınla"}</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === row.id}
                  onClick={() => void handleDelete(row)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2 py-1 text-[10px] font-bold text-[var(--text-muted)] hover:text-rose-500 disabled:opacity-50 cursor-pointer"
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
