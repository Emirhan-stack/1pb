import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight, Clock, Eye, User } from "lucide-react";
import { NewsCard } from "@/components/NewsCard";
import { ShareButtons } from "@/components/ShareButtons";
import { SportBadge } from "@/components/SportBadge";
import { SportCardArt } from "@/components/SportCardArt";
import { NEWS_ARTICLES } from "@/data/news";
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
} from "@/lib/articles";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildNewsArticleJsonLd,
} from "@/lib/seo";
import { SPORT_META } from "@/data/sports";

export const instant = false;

export function generateStaticParams() {
  return NEWS_ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) {
    return { title: "Haber bulunamadı" };
  }
  const seoTitle = article.metaTitle || article.title;
  const seoDesc = article.metaDescription || article.summary;
  return {
    title: seoTitle,
    description: seoDesc,
    keywords: article.focusKeyword ? [article.focusKeyword] : undefined,
    alternates: {
      canonical: `/haber/${article.slug}`,
    },
    openGraph: {
      title: seoTitle,
      description: seoDesc,
      type: "article",
      url: absoluteUrl(`/haber/${article.slug}`),
      publishedTime: article.publishedAt,
      authors: [article.author],
      section: article.category,
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDesc,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { articles } = await getPublishedArticles();
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();

  const sameSport = articles.filter(
    (a) => a.slug !== article.slug && a.sport === article.sport
  );
  const others = articles.filter(
    (a) => a.slug !== article.slug && a.sport !== article.sport
  );
  const related = [...sameSport, ...others].slice(0, 3);
  const articleJsonLd = buildNewsArticleJsonLd(article);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: SPORT_META[article.sport].label, path: "/#gundem" },
    { name: article.title, path: `/haber/${article.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Semantic Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]"
      >
        <Link href="/" className="hover:text-[var(--primary)]">
          Ana Sayfa
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/#gundem" className="hover:text-[var(--primary)]">
          {SPORT_META[article.sport].label}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate max-w-[260px] text-[var(--text-secondary)]">
          {article.category}
        </span>
      </nav>

      <Link
        href="/"
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Gündeme Dön</span>
      </Link>

      <article className="mt-5 surface-card overflow-hidden rounded-3xl">
        <div className="relative">
          {article.coverUrl ? (
            <div className="relative h-64 w-full sm:h-80 overflow-hidden bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.coverUrl}
                alt={article.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25" />
            </div>
          ) : (
            <SportCardArt
              sport={article.sport}
              label={article.accentLabel}
              size="lg"
            />
          )}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <SportBadge sport={article.sport} inverted />
            <span className="rounded-full bg-black/55 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm border border-white/15">
              {article.league}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            <span>{article.category}</span>
            <span>•</span>
            <time
              dateTime={article.publishedAt}
              className="inline-flex items-center gap-1"
            >
              <Clock className="h-3.5 w-3.5" />
              {article.relativeTime} · {article.readTime}
            </time>
            <span>•</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <Eye className="h-3.5 w-3.5" />
              {article.views}
            </span>
          </div>

          <h1 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[1.02] tracking-tight text-[var(--text-primary)] sm:text-5xl">
            {article.title}
          </h1>

          <p className="mt-4 text-base font-medium leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            {article.summary}
          </p>

          <div className="mt-6 flex flex-col gap-4 border-y border-[var(--border)] py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[var(--text-primary)]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                <User className="h-4 w-4" />
              </span>
              <span>{article.author}</span>
            </div>
            <ShareButtons title={article.title} />
          </div>

          <div className="mt-7 space-y-5 text-[15px] leading-8 text-[var(--text-secondary)] sm:text-base">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </article>

      {/* Related Stories */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[var(--text-primary)]">
          Bunlara da Göz At
        </h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <NewsCard key={item.slug} article={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
