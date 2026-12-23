"use client";

import { CheckCircle2, MessageSquareText } from "lucide-react";
import { useSyncExternalStore } from "react";
import { COMMUNITY_POLL } from "@/data/games";
import type { PollData } from "@/lib/types";

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getVote(storageKey: string): string | null {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

export function CommunityPoll({ poll = COMMUNITY_POLL }: { poll?: PollData | null }) {
  const activePoll = poll;
  const storageKey = activePoll ? `1pb-poll-${activePoll.id}` : "1pb-poll-none";
  const selectedId = useSyncExternalStore(
    subscribe,
    () => getVote(storageKey),
    () => null
  );

  if (!activePoll) return null;

  const handleVote = (optionId: string) => {
    try {
      window.localStorage.setItem(storageKey, optionId);
    } catch {
      // Ignore storage errors
    }
    listeners.forEach((listener) => listener());
  };

  const totalVotes =
    activePoll.options.reduce((sum, opt) => sum + opt.votes, 0) +
    (selectedId ? 1 : 0);

  return (
    <section className="surface-card rounded-2xl p-5">
      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--secondary)]">
        <MessageSquareText className="h-3.5 w-3.5" />
        <span>Topluluk Anketi</span>
      </div>

      <h3 className="mt-2 font-display text-xl font-bold leading-snug text-[var(--text-primary)]">
        {activePoll.question}
      </h3>

      <div className="mt-4 space-y-2.5">
        {activePoll.options.map((opt) => {
          const votes = opt.votes + (selectedId === opt.id ? 1 : 0);
          const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
          const isPicked = selectedId === opt.id;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleVote(opt.id)}
              className={`relative w-full overflow-hidden rounded-xl border p-3 text-left text-xs font-semibold transition-all cursor-pointer ${
                isPicked
                  ? "border-[var(--primary)] text-[var(--text-primary)]"
                  : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              }`}
            >
              {selectedId && (
                <span
                  className="absolute inset-y-0 left-0 transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: isPicked
                      ? "var(--primary-soft)"
                      : "var(--surface-elevated)",
                  }}
                />
              )}
              <span className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  {isPicked && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />
                  )}
                  {opt.label}
                </span>
                {selectedId && (
                  <span className="font-mono font-bold tabular-nums text-[var(--text-primary)]">
                    %{pct}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] text-[var(--text-muted)]">
        {selectedId
          ? `Oyun kaydedildi · Toplam ${totalVotes} oy`
          : "Oy vermek için bir seçeneğe dokun."}
      </p>
    </section>
  );
}
