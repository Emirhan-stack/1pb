"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, CalendarDays, Feather, Gamepad2, Menu, Newspaper, Shield, Star, X } from "lucide-react";
import { useState } from "react";
import { useFavoriteTeam } from "@/lib/useFavoriteTeam";
import { FavoriteTeamModal } from "./FavoriteTeamModal";
import { InstagramIcon } from "./SocialIcons";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Gündem", icon: Newspaper },
  { href: "/kose-yazilari", label: "Yazılar", icon: Feather },
  { href: "/maclar", label: "Maçlar", icon: CalendarDays },
  { href: "/takim", label: "Takımlar", icon: Shield },
  { href: "/transfer", label: "Transfer", icon: ArrowLeftRight },
  { href: "/oyunlar", label: "Oyunlar", icon: Gamepad2, highlight: true },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const { team: favoriteTeam } = useFavoriteTeam();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/haber");
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--surface-glass)] backdrop-blur-xl">
      <div className="mx-auto flex h-[60px] md:h-[72px] max-w-7xl items-center justify-between gap-3 md:gap-4 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 md:gap-3 shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <span className="ring-brand-gradient rounded-full p-[2px] shadow-sm transition-transform group-hover:scale-105">
            <span className="block h-9 w-9 md:h-12 md:w-12 overflow-hidden rounded-full bg-black">
              <Image
                src="/brand/logo-main.png"
                alt="1pasabakar logosu"
                width={48}
                height={48}
                className="h-full w-full object-cover"
                priority
              />
            </span>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl md:text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
              1<span className="brand-gradient-text">PASABAKAR</span>
            </span>
            <span className="text-[9px] md:text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Sports Digital
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Ana menü" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  active
                    ? item.highlight
                      ? "bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold)]/35"
                      : "bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/30"
                    : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)] border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.highlight && !active && (
                  <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-gold)]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTeamModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-all hover:border-[var(--primary)] cursor-pointer"
            title={favoriteTeam ? `Favori takım: ${favoriteTeam.name}` : "Favori takım seç"}
          >
            {favoriteTeam ? (
              <>
                <span
                  className="flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-extrabold text-white"
                  style={{
                    background: `linear-gradient(135deg, ${favoriteTeam.primaryColor}, ${favoriteTeam.secondaryColor})`,
                  }}
                >
                  {favoriteTeam.short.slice(0, 1)}
                </span>
                <span className="hidden sm:inline font-bold">{favoriteTeam.short}</span>
              </>
            ) : (
              <>
                <Star className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                <span className="hidden sm:inline">Takım</span>
              </>
            )}
          </button>

          <a
            href="https://www.instagram.com/1pasabakartv/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--secondary)] hover:text-[var(--secondary)]"
          >
            <InstagramIcon className="h-3.5 w-3.5" />
            <span>@1pasabakartv</span>
          </a>

          <ThemeToggle variant="compact" />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4">
          <nav className="flex flex-col gap-1.5" aria-label="Mobil menü">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <a
              href="https://www.instagram.com/1pasabakartv/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--secondary)]"
            >
              <InstagramIcon className="h-4 w-4" />
              <span>@1pasabakartv</span>
            </a>
            <ThemeToggle variant="segmented" />
          </div>
        </div>
      )}
      <FavoriteTeamModal
        open={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
      />
    </header>
  );
}
