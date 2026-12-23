import { NEWS_ARTICLES } from "@/data/news";
import type { NewsArticle, Sport } from "./types";
import { isSupabaseConfigured, supabaseSelect } from "./supabase";

interface SupabaseArticleRow {
  slug: string;
  title: string;
  summary: string;
  content: unknown;
  sport: Sport;
  category: string;
  league: string;
  author: string;
  cover_url: string | null;
  accent_label: string | null;
  status: "draft" | "published";
  featured: boolean;
  views: number;
  published_at: string | null;
  created_at: string;
}

function formatRelativeTr(iso: string): string {
  const diffMs = Date.now() - Date.parse(iso);
  if (Number.isNaN(diffMs) || diffMs < 0) return "Az önce";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} sa önce`;
  const days = Math.floor(hours / 24);
  return `${days} gün önce`;
}

function estimateReadTime(paragraphs: string[]): string {
  const words = paragraphs.join(" ").trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 180));
  return `${mins} dk okuma`;
}

function formatViews(views: number): string {
  if (views >= 1000) {
    return `${(views / 1000).toFixed(1).replace(".", ",")}B`;
  }
  return String(views);
}

function mapRowToArticle(row: SupabaseArticleRow): NewsArticle {
  const content = Array.isArray(row.content)
    ? row.content.map((p) => String(p)).filter(Boolean)
    : [];
  const publishedIso = row.published_at || row.created_at;

  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    content: content.length > 0 ? content : [row.summary],
    sport: row.sport,
    category: row.category || "Gündem",
    league: row.league || "Genel",
    author: row.author || "1pasabakar Editör",
    publishedAt: publishedIso,
    relativeTime: formatRelativeTr(publishedIso),
    readTime: estimateReadTime(content.length > 0 ? content : [row.summary]),
    featured: row.featured,
    views: formatViews(row.views ?? 0),
    accentLabel: row.accent_label || row.category.toUpperCase(),
    coverUrl: row.cover_url ?? undefined,
  };
}

/**
 * Supabase'ten yayındaki haberleri çeker; henüz yayın yoksa veya bağlantı
 * kurulamazsa yerel NEWS_ARTICLES demo verisiyle kesintisiz birleştirir.
 */
export async function getPublishedArticles(): Promise<{
  articles: NewsArticle[];
  source: "supabase" | "demo";
}> {
  if (!isSupabaseConfigured()) {
    return { articles: NEWS_ARTICLES, source: "demo" };
  }

  const { data, error } = await supabaseSelect<SupabaseArticleRow>(
    "articles",
    "select=slug,title,summary,content,sport,category,league,author,cover_url,accent_label,status,featured,views,published_at,created_at&status=eq.published&order=published_at.desc.nullslast&limit=40"
  );

  if (error || !data || data.length === 0) {
    return { articles: NEWS_ARTICLES, source: "demo" };
  }

  const live = data.map(mapRowToArticle);
  const liveSlugs = new Set(live.map((a) => a.slug));
  const fallbackExtras = NEWS_ARTICLES.filter((a) => !liveSlugs.has(a.slug));

  return {
    articles: [...live, ...fallbackExtras],
    source: "supabase",
  };
}

export async function getPublishedArticleBySlug(
  slug: string
): Promise<NewsArticle | undefined> {
  const { articles } = await getPublishedArticles();
  return articles.find((a) => a.slug === slug);
}
