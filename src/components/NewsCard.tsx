import Link from "next/link";
import { Clock, Eye } from "lucide-react";
import type { NewsArticle } from "@/lib/types";
import { SportBadge } from "./SportBadge";
import { SportCardArt } from "./SportCardArt";

interface NewsCardProps {
  article: NewsArticle;
}

export function NewsCard({ article }: NewsCardProps) {
  return (
    <Link
      href={`/haber/${article.slug}`}
      className="group surface-card flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-[var(--primary)]/50"
    >
      <div className="relative">
        {article.coverUrl ? (
          <div className="relative h-44 w-full overflow-hidden bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverUrl}
              alt={article.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
          </div>
        ) : (
          <SportCardArt sport={article.sport} label={article.accentLabel} />
        )}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <SportBadge sport={article.sport} inverted />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <span>{article.league}</span>
          <span>•</span>
          <span>{article.category}</span>
        </div>

        <h3 className="mt-2 font-display text-2xl font-bold leading-[1.08] tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-[var(--primary)]">
          {article.title}
        </h3>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          {article.summary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {article.relativeTime} · {article.readTime}
          </span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
            <Eye className="h-3.5 w-3.5" />
            {article.views}
          </span>
        </div>
      </div>
    </Link>
  );
}
