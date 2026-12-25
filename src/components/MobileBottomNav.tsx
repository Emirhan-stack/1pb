"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, CalendarDays, Gamepad2, Newspaper, Shield } from "lucide-react";

import type { ComponentType } from "react";

interface NavTab {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  highlight?: boolean;
}

const TABS: NavTab[] = [
  { href: "/", label: "Gündem", icon: Newspaper },
  { href: "/maclar", label: "Maçlar", icon: CalendarDays },
  { href: "/takim", label: "Takımlar", icon: Shield },
  { href: "/transfer", label: "Transfer", icon: ArrowLeftRight },
  { href: "/oyunlar", label: "Oyunlar", icon: Gamepad2, highlight: true },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/haber");
    return pathname.startsWith(href);
  };

  return (
    <nav
      aria-label="Mobil alt menü"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border)] bg-[var(--surface-glass)] backdrop-blur-xl md:hidden pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-bold transition-colors ${
                active
                  ? tab.highlight
                    ? "text-[var(--accent-gold)]"
                    : "text-[var(--primary)]"
                  : "text-[var(--text-muted)] active:text-[var(--text-primary)]"
              }`}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                  active
                    ? tab.highlight
                      ? "bg-[var(--accent-gold-soft)]"
                      : "bg-[var(--primary-soft)]"
                    : ""
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 1.9} />
              </span>
              <span className="leading-none">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
