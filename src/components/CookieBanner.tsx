"use client";

import Link from "next/link";
import { Cookie } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

const CONSENT_KEY = "1pb-cookie-consent-v1";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return "essential";
  }
}

export function CookieBanner() {
  const saved = useSyncExternalStore(subscribe, getSnapshot, () => "ssr");
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || saved !== null) return null;

  const choose = (value: "all" | "essential") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
      listeners.forEach((l) => l());
    } catch {
      // ignore
    }
    setDismissed(true);
  };

  return (
    <div
      role="dialog"
      aria-label="Çerez tercihi"
      className="fixed inset-x-3 bottom-20 z-[60] mx-auto max-w-2xl rounded-2xl border border-[var(--border-strong)] bg-[var(--surface)]/95 p-4 shadow-2xl backdrop-blur-xl md:bottom-5 md:inset-x-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <Cookie className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold)]" />
          <p>
            Tema, favori takım ve oyun skorlarını hatırlamak ile site deneyimini
            iyileştirmek için çerezler ve yerel depolama kullanıyoruz.{" "}
            <Link
              href="/cerez-politikasi"
              className="font-bold text-[var(--primary)] hover:underline"
            >
              Çerez Politikası
            </Link>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => choose("essential")}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            Sadece Zorunlu
          </button>
          <button
            type="button"
            onClick={() => choose("all")}
            className="rounded-full bg-[var(--primary)] px-4 py-1.5 text-[11px] font-extrabold text-[var(--on-primary)] hover:bg-[var(--primary-hover)] cursor-pointer whitespace-nowrap"
          >
            Kabul Et
          </button>
        </div>
      </div>
    </div>
  );
}
