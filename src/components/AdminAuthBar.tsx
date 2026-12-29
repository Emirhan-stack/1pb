"use client";

import { KeyRound, LogOut, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  supabaseSignInWithPassword,
  type SupabaseAuthSession,
} from "@/lib/supabase";

interface AdminAuthBarProps {
  supabaseConfigured: boolean;
  session: SupabaseAuthSession | null;
  onSessionChange: (session: SupabaseAuthSession | null) => void;
}

export function AdminAuthBar({
  supabaseConfigured,
  session,
  onSessionChange,
}: AdminAuthBarProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!supabaseConfigured) {
    return (
      <div className="mx-auto max-w-md py-16">
        <div className="surface-card rounded-3xl p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
            <KeyRound className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            Yönetim Paneli
          </h1>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            Ortam yapılandırması tamamlanmadığı için giriş şu an kapalı.
          </p>
        </div>
      </div>
    );
  }

  const role = session?.user.app_metadata?.role;
  const hasAccess = role === "admin" || role === "editor";

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("E-posta ve şifre gerekli.");
      return;
    }
    setLoading(true);
    const { session: nextSession, error: err } = await supabaseSignInWithPassword(
      email.trim(),
      password
    );
    setLoading(false);
    if (err || !nextSession) {
      setError(err || "Giriş yapılamadı.");
      return;
    }
    onSessionChange(nextSession);
    try {
      if (rememberMe) {
        window.localStorage.setItem(
          "1pb-admin-session-v1",
          JSON.stringify(nextSession)
        );
      } else {
        window.localStorage.removeItem("1pb-admin-session-v1");
      }
    } catch {
      // storage inaccessible
    }
    setPassword("");
  };

  if (session && hasAccess) {
    const isAdmin = role === "admin";
    return (
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[var(--primary)]/35 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              {session.user.email} ·{" "}
              <span className={isAdmin ? "text-[var(--primary)]" : "text-[var(--secondary)]"}>
                {isAdmin ? "Admin Yetkili" : "Editör Yetkili"}
              </span>
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {isAdmin
                ? "İçerik, onay bekleyen taslaklar, puan durumu, maç, transfer ve video kartları canlı veritabanına bağlı."
                : "Taslak oluşturup düzenleyebilir, görsel yükleyip admin onayına gönderebilirsin."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              window.localStorage.removeItem("1pb-admin-session-v1");
            } catch {
              // ignore
            }
            onSessionChange(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-rose-500 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Çıkış Yap</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md py-12 sm:py-16">
      <div className="surface-card rounded-3xl p-7 sm:p-8">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <KeyRound className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            Yönetici Girişi
          </h1>
          <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
            Devam etmek için yetkili hesabınızla giriş yapın.
          </p>
        </div>

        {session && !hasAccess ? (
          <div className="mt-6 space-y-4 text-center">
            <p className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs font-semibold text-amber-500">
              {session.user.email} hesabında yönetici yetkisi tanımlı değil.
            </p>
            <button
              type="button"
              onClick={() => onSessionChange(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Farklı Hesapla Giriş</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                E-posta
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@1pasabakar.com"
                autoComplete="email"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                Şifre
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[var(--primary)]"
              />
              <span>Bu cihazda beni hatırla</span>
            </label>

            {error && (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-500">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[var(--primary)] py-3 text-sm font-extrabold text-[var(--on-primary)] transition-colors hover:bg-[var(--primary-hover)] cursor-pointer disabled:opacity-60"
            >
              {loading ? "Kontrol ediliyor..." : "Giriş Yap"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
