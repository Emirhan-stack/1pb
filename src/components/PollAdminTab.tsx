"use client";

import { Eye, EyeOff, Save } from "lucide-react";
import { useEffect, useState } from "react";
import type { SupabaseAuthSession } from "@/lib/supabase";
import type { Sport } from "@/lib/types";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function PollAdminTab({
  authSession,
  onNotify,
}: {
  authSession: SupabaseAuthSession;
  onNotify: (msg: string, kind?: "ok" | "error") => void;
}) {
  const [pollId, setPollId] = useState("poll-mvp-2");
  const [sport, setSport] = useState<Sport>("futbol");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(["", "", "", ""]);
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(
      `${SUPABASE_URL}/rest/v1/polls?select=id,sport,question,options,active&order=created_at.desc&limit=1`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
        },
      }
    )
      .then((r) => r.json())
      .then((rows) => {
        const row = Array.isArray(rows) ? rows[0] : null;
        if (!row) return;
        setPollId(row.id);
        setSport(row.sport);
        setQuestion(row.question);
        setActive(Boolean(row.active));
        const opts = Array.isArray(row.options)
          ? row.options.map((o: { label: string }) => o.label)
          : [];
        setOptions([
          opts[0] ?? "",
          opts[1] ?? "",
          opts[2] ?? "",
          opts[3] ?? "",
        ]);
      })
      .catch(() => {});
  }, [authSession.access_token]);

  const handleSave = async (nextActive = active) => {
    const cleanOpts = options
      .map((o) => o.trim())
      .filter(Boolean)
      .map((label, idx) => ({ id: `opt-${idx + 1}`, label }));

    if (!question.trim() || cleanOpts.length < 2) {
      onNotify("Soru ve en az 2 seçenek gerekli.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/polls?on_conflict=id`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({
          id: pollId || "poll-mvp-2",
          sport,
          question: question.trim(),
          options: cleanOpts,
          active: nextActive,
        }),
      });
      if (!res.ok) {
        onNotify(`Anket kayıt hatası (${res.status})`, "error");
      } else {
        setActive(nextActive);
        onNotify(
          nextActive
            ? "Anket güncellendi ve ana sayfada yayında!"
            : "Anket ana sayfadan gizlendi."
        );
      }
    } catch {
      onNotify("Bağlantı hatası oluştu.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="surface-card space-y-4 rounded-2xl p-6 max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            Topluluk Anketi Yönetimi
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Soruyu ve şıkları düzenle veya anketi tek tıkla ana sayfadan gizle.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleSave(!active)}
          disabled={saving}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold cursor-pointer ${
            active
              ? "border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:text-rose-500"
              : "bg-[var(--primary-soft)] text-[var(--primary)]"
          }`}
        >
          {active ? (
            <>
              <EyeOff className="h-3.5 w-3.5" />
              <span>Anketi Gizle</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" />
              <span>Anketi Yayınla</span>
            </>
          )}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_150px]">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Anket sorusu..."
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
        />
        <select
          value={sport}
          onChange={(e) => setSport(e.target.value as Sport)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
        >
          <option value="futbol">Futbol</option>
          <option value="basketbol">Basketbol</option>
          <option value="voleybol">Voleybol</option>
        </select>
      </div>

      <div className="space-y-2.5">
        {options.map((opt, idx) => (
          <input
            key={idx}
            type="text"
            value={opt}
            onChange={(e) =>
              setOptions((prev) =>
                prev.map((v, i) => (i === idx ? e.target.value : v))
              )
            }
            placeholder={`Seçenek ${idx + 1}${idx >= 2 ? " (opsiyonel)" : ""}`}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => void handleSave(active)}
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-xs font-extrabold text-[var(--on-primary)] cursor-pointer disabled:opacity-60"
      >
        <Save className="h-3.5 w-3.5" />
        <span>{saving ? "Kaydediliyor..." : "Anketi Kaydet"}</span>
      </button>
    </section>
  );
}
