import { Eye, Play } from "lucide-react";
import type { ReelItem } from "@/data/reels";
import { SPORT_META } from "@/data/sports";
import { InstagramIcon, YouTubeIcon } from "./SocialIcons";

export function ReelsStrip({ items = [] }: { items?: ReelItem[] }) {
  if (!items || items.length === 0) return null;
  return (
    <section className="mt-12">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--secondary)]">
            <InstagramIcon className="h-3.5 w-3.5" />
            <span>@1pasabakartv · Kısa Video</span>
          </span>
          <h2 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            Reels & Shorts Vitrini
          </h2>
        </div>

        <a
          href="https://www.instagram.com/1pasabakartv/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold text-[var(--primary)] hover:underline"
        >
          Tüm videoları gör →
        </a>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {items.map((reel) => {
          const accent =
            reel.sport === "futbol"
              ? "#54F514"
              : reel.sport === "basketbol"
                ? "#FF9838"
                : "#00D4FF";

          const bg =
            reel.sport === "futbol"
              ? "linear-gradient(160deg, #072709 0%, #06121A 52%, #05080D 100%)"
              : reel.sport === "basketbol"
                ? "linear-gradient(160deg, #351605 0%, #1B0F12 52%, #05080D 100%)"
                : "linear-gradient(160deg, #042939 0%, #07142C 52%, #05080D 100%)";

          return (
            <a
              key={reel.id}
              href={reel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex aspect-[9/14] flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--primary)]/60"
              style={{ background: bg }}
            >
              {/* Thumbnail image (auto-loaded for YouTube Shorts/Videos) */}
              {reel.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={reel.thumbnailUrl}
                  alt={reel.title}
                  loading="lazy"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70 transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div
                  className="pointer-events-none absolute inset-0 opacity-25"
                  style={{
                    backgroundImage: `radial-gradient(${accent} 1px, transparent 1px)`,
                    backgroundSize: "13px 13px",
                  }}
                />
              )}
              {/* Accent radial glow */}
              <div
                className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full blur-3xl opacity-35 transition-opacity group-hover:opacity-60"
                style={{ backgroundColor: accent }}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/35" />

              {/* Top Row */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span
                  className="rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-sm border border-white/15"
                  style={{ color: accent }}
                >
                  {reel.tag}
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm">
                  {reel.platform === "instagram" ? (
                    <InstagramIcon className="h-3.5 w-3.5" />
                  ) : (
                    <YouTubeIcon className="h-3.5 w-3.5" />
                  )}
                </span>
              </div>

              {/* Center Play Button */}
              <div className="relative z-10 flex items-center justify-center">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/45 text-white backdrop-blur-sm transition-all duration-300 group-hover:scale-110"
                  style={{ boxShadow: `0 0 24px ${accent}55` }}
                >
                  <Play className="h-5 w-5 translate-x-0.5 fill-current" />
                </span>
              </div>

              {/* Bottom Caption */}
              <div className="relative z-10">
                <p
                  className="text-[10px] font-bold uppercase tracking-widest"
                  style={{ color: accent }}
                >
                  {SPORT_META[reel.sport].label} · {reel.duration}
                </p>
                <h3 className="mt-1 font-display text-xl font-extrabold leading-[1.05] text-white group-hover:underline">
                  {reel.title}
                </h3>
                <p className="mt-1 line-clamp-1 text-[11px] text-slate-300">
                  {reel.subtitle}
                </p>
                <div className="mt-2.5 flex items-center gap-1 font-mono text-[10px] font-semibold text-slate-300">
                  <Eye className="h-3 w-3" />
                  <span>{reel.views}</span>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
