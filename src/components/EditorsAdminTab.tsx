"use client";

import { RefreshCw, ShieldCheck, Trash2, UserPlus, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { SupabaseAuthSession } from "@/lib/supabase";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

interface ManagedUser {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

export function EditorsAdminTab({
  authSession,
  onNotify,
}: {
  authSession: SupabaseAuthSession;
  onNotify: (msg: string, kind?: "ok" | "error") => void;
}) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadUsers = () => {
    setLoading(true);
    fetch(`${SUPABASE_URL}/functions/v1/manage-editors`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${authSession.access_token}`,
      },
    })
      .then((res) => res.json())
      .then((json: { ok?: boolean; users?: ManagedUser[]; error?: string }) => {
        if (json.ok && Array.isArray(json.users)) setUsers(json.users);
        else onNotify(json.error || "Kullanıcı listesi alınamadı.", "error");
      })
      .catch(() => onNotify("Bağlantı hatası.", "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    fetch(`${SUPABASE_URL}/functions/v1/manage-editors`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${authSession.access_token}`,
      },
    })
      .then((res) => res.json())
      .then((json: { ok?: boolean; users?: ManagedUser[] }) => {
        if (active && json.ok && Array.isArray(json.users)) setUsers(json.users);
      })
      .catch(() => {
        if (active) setUsers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authSession.access_token]);

  const handleAddEditor = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 8) {
      onNotify("Geçerli e-posta ve en az 8 karakterli şifre gir.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/manage-editors`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${authSession.access_token}`,
        },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        user?: ManagedUser;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.user) {
        onNotify(json.error || "Editör eklenemedi.", "error");
        return;
      }
      setUsers((prev) => [json.user!, ...prev]);
      setEmail("");
      setPassword("");
      onNotify(`${json.user.email} editör olarak eklendi!`);
    } catch {
      onNotify("Ekleme sırasında bağlantı hatası.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: ManagedUser) => {
    setDeletingId(user.id);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/functions/v1/manage-editors?id=${encodeURIComponent(user.id)}`,
        {
          method: "DELETE",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${authSession.access_token}`,
          },
        }
      );
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Editör silinemedi.", "error");
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      onNotify(`${user.email} kaldırıldı.`);
    } catch {
      onNotify("Silme sırasında bağlantı hatası.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="surface-card rounded-2xl p-6 lg:col-span-5">
        <h2 className="inline-flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
          <UserPlus className="h-5 w-5 text-[var(--primary)]" />
          <span>Yeni Editör Ekle</span>
        </h2>
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          Buradan eklenen hesaplar otomatik olarak <strong>editör</strong> rolü alır:
          yalnızca taslak yazar, görsel yükler ve senin onayına gönderir.
        </p>

        <form onSubmit={handleAddEditor} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              Editör E-postası
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="editor@1pasabakar.com"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
              Geçici Şifre (en az 8 karakter)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-[var(--primary)] px-5 py-2.5 text-xs font-extrabold text-[var(--on-primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Ekleniyor..." : "Editörü Oluştur"}
          </button>
        </form>
      </section>

      <section className="surface-card rounded-2xl p-6 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            <Users className="h-5 w-5 text-[var(--secondary)]" />
            <span>Ekip ({users.length})</span>
          </h2>
          <button
            type="button"
            onClick={loadUsers}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1 text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--primary)] cursor-pointer"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            <span>Yenile</span>
          </button>
        </div>

        {loading ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">Yükleniyor...</p>
        ) : users.length === 0 ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">Henüz kayıtlı kullanıcı yok.</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {users.map((u) => {
              const isRowAdmin = u.role === "admin";
              return (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {u.email}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-semibold">
                      {isRowAdmin ? (
                        <span className="inline-flex items-center gap-1 text-[var(--primary)]">
                          <ShieldCheck className="h-3 w-3" /> Admin
                        </span>
                      ) : (
                        <span className="text-[var(--secondary)]">Editör</span>
                      )}
                    </p>
                  </div>

                  {!isRowAdmin && (
                    <button
                      type="button"
                      disabled={deletingId === u.id}
                      onClick={() => void handleDelete(u)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-muted)] hover:border-rose-500/40 hover:text-rose-500 disabled:opacity-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Kaldır</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
