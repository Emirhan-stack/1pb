"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

interface ThemeToggleProps {
  variant?: "compact" | "segmented";
}

export function ThemeToggle({ variant = "compact" }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (variant === "segmented") {
    const active = mounted ? theme ?? "dark" : "dark";
    const options = [
      { id: "dark", label: "Koyu", icon: Moon },
      { id: "light", label: "Açık", icon: Sun },
      { id: "system", label: "Sistem", icon: Monitor },
    ] as const;

    return (
      <div
        role="group"
        aria-label="Tema seçimi"
        className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] p-1"
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          const isActive = active === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTheme(opt.id)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? "bg-[var(--primary)] text-[var(--on-primary)] shadow-sm"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const currentResolved = mounted ? resolvedTheme : "dark";

  const cycleTheme = () => {
    if (theme === "dark") setTheme("light");
    else if (theme === "light") setTheme("system");
    else setTheme("dark");
  };

  const label = !mounted
    ? "Tema"
    : theme === "system"
      ? "Sistem"
      : theme === "light"
        ? "Açık"
        : "Koyu";

  return (
    <button
      type="button"
      onClick={cycleTheme}
      title={`Tema: ${label} (değiştirmek için tıkla)`}
      aria-label={`Tema değiştir (şu an ${label})`}
      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
    >
      {mounted && theme === "system" ? (
        <Monitor className="h-3.5 w-3.5" />
      ) : currentResolved === "light" ? (
        <Sun className="h-3.5 w-3.5" />
      ) : (
        <Moon className="h-3.5 w-3.5" />
      )}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
