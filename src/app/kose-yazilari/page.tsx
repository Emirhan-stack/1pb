import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Feather } from "lucide-react";
import { SportBadge } from "@/components/SportBadge";
import { getPublishedArticles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Köşe Yazıları & Özel Dosyalar",
  description:
    "Futbol, basketbol ve voleybol taktik analizleri, özel dosyalar ve editör köşe yazıları.",
  alternates: { canonical: "/kose-yazilari" },
};

const COLUMN_CATEGORIES = [
  "köşe yazısı",
  "özel dosya",
  "taktik analiz",
  "analiz",
];

function authorGradient(sport: string) {
  if (sport === "basketbol") return "linear-gradient(135deg, #FF9838, #7C2D12)";
  if (sport === "voleybol") return "linear-gradient(135deg, #00D4FF, #0F5BFF)";
  return "linear-gradient(135deg, #54F514, #0A1D8F)";
}

async function LiveColumnsGrid() {
  const { articles } = await getPublishedArticles();
  const columns = articles.filter((a) =>
    COLUMN_CATEGORIES.includes(a.category.trim().toLocaleLowerCase("tr-TR"))
  );

  if (columns.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
        Şu an yayında köşe yazısı veya analiz dosyası bulunmuyor.
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {columns.map((col) => (
        <Link
          key={col.slug}
          href={`/haber/${col.slug}`}
          className="group surface-card flex flex-col rounded-2xl p-6 transition-all hover:-translate-y-1 hover:border-[var(--primary)]/55"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--primary)]">
              {col.category}
            </span>
            <SportBadge sport={col.sport} compact />
          </div>

          <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.06] text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">
            “{col.title}”
          </h2>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
            {col.summary}
          </p>

          <div className="mt-auto flex items-center justify-between border-t border-[var(--border)] pt-5">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full font-display text-base font-extrabold text-white shadow"
                style={{ background: authorGradient(col.sport) }}
              >
                {col.author.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {col.author}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {col.relativeTime} · {col.readTime}
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--primary)]" />
          </div>
        </Link>
      ))}
    </div>
  );
}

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
          Yönetim panelinden &ldquo;Köşe Yazısı&rdquo;, &ldquo;Özel Dosya&rdquo;
          veya &ldquo;Taktik Analiz&rdquo; formatında yayınladığın tüm içerikler
          otomatik burada listelenir.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
            Yükleniyor...
          </div>
        }
      >
        <LiveColumnsGrid />
      </Suspense>
    </div>
  );
}
