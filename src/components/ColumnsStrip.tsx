import Link from "next/link";
import { ArrowRight, Feather } from "lucide-react";
import { EDITORIAL_COLUMNS } from "@/data/columns";
import { SportBadge } from "./SportBadge";

export function ColumnsStrip() {
  return (
    <section className="mt-12">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--primary)]">
            <Feather className="h-3.5 w-3.5" />
            <span>Özel İçerik · Analiz</span>
          </span>
          <h2 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
            Köşe Yazıları & Dosyalar
          </h2>
        </div>

        <Link
          href="/kose-yazilari"
          className="text-xs font-bold text-[var(--primary)] hover:underline"
        >
          Tüm yazıları gör →
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {EDITORIAL_COLUMNS.map((col) => (
          <Link
            key={col.id}
            href={`/haber/${col.articleSlug}`}
            className="group surface-card flex flex-col rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--primary)]/55"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-[var(--surface-elevated)] border border-[var(--border)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {col.tag}
              </span>
              <SportBadge sport={col.sport} compact />
            </div>

            <h3 className="mt-4 font-display text-2xl font-extrabold leading-[1.08] tracking-tight text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">
              “{col.title}”
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {col.excerpt}
            </p>

            <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold text-white shadow"
                  style={{ background: col.authorGradient }}
                >
                  {col.authorInitials}
                </span>
                <div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {col.authorName}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {col.publishedLabel} · {col.readTime}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--primary)]" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
