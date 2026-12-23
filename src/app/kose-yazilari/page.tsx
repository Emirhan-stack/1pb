import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Feather } from "lucide-react";
import { SportBadge } from "@/components/SportBadge";
import { EDITORIAL_COLUMNS } from "@/data/columns";

export const metadata: Metadata = {
  title: "Köşe Yazıları & Özel Dosyalar",
  description:
    "Futbol, basketbol ve voleybol taktik analizleri, özel dosyalar ve editör köşe yazıları.",
  alternates: { canonical: "/kose-yazilari" },
};

export default function ColumnsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
          <Feather className="h-3.5 w-3.5" />
          <span>Editöryal</span>
        </div>
        <h1 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Köşe Yazıları & <span className="brand-gradient-text">Özel Dosyalar</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-secondary)]">
          Kopya haber yerine özgün analiz ve yorum: Google SEO&apos;nun ve sadık
          okuyucunun en sevdiği format. Yeni yazılar <code>/admin</code> panelinden
          eklenebilecek.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {EDITORIAL_COLUMNS.map((col) => (
          <Link
            key={col.id}
            href={`/haber/${col.articleSlug}`}
            className="group surface-card flex flex-col rounded-2xl p-6 transition-all hover:-translate-y-1 hover:border-[var(--primary)]/55"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--primary)]">
                {col.tag}
              </span>
              <SportBadge sport={col.sport} compact />
            </div>

            <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.06] text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">
              “{col.title}”
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              {col.excerpt}
            </p>

            <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-5">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full font-display text-base font-extrabold text-white shadow"
                  style={{ background: col.authorGradient }}
                >
                  {col.authorInitials}
                </span>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    {col.authorName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {col.authorRole} · {col.readTime}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--primary)]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
