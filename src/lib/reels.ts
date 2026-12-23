import { REELS_ITEMS, type ReelItem } from "@/data/reels";
import type { Sport } from "./types";
import { isSupabaseConfigured, supabaseSelect } from "./supabase";

interface SupabaseReelRow {
  id: string;
  title: string;
  sport: Sport;
  platform: "instagram" | "youtube";
  url: string;
  thumbnail_url: string | null;
  duration_label: string | null;
  tag: string | null;
  views_label: string | null;
}

export async function getLiveReels(): Promise<ReelItem[]> {
  if (!isSupabaseConfigured()) return REELS_ITEMS;

  const { data, error } = await supabaseSelect<SupabaseReelRow>(
    "reels",
    "select=id,title,sport,platform,url,thumbnail_url,duration_label,tag,views_label&order=published_at.desc&limit=8"
  );

  if (error || !data || data.length === 0) return REELS_ITEMS;

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    subtitle:
      row.platform === "instagram"
        ? "Instagram Reels · @1pasabakartv"
        : "YouTube Shorts · @1pasabakartv",
    sport: row.sport,
    platform: row.platform,
    duration: row.duration_label || "0:45",
    views: row.views_label || "Yeni",
    tag: row.tag || (row.platform === "instagram" ? "REELS" : "SHORTS"),
    url: row.url,
    thumbnailUrl: row.thumbnail_url ?? undefined,
  }));
}
