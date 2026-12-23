import type { Sport } from "@/lib/types";

export interface ReelItem {
  id: string;
  title: string;
  subtitle: string;
  sport: Sport;
  platform: "instagram" | "youtube";
  duration: string;
  views: string;
  tag: string;
  url: string;
  thumbnailUrl?: string;
}

// Örnek video/reels kartları — Supabase `reels` tablosu veya YouTube RSS ile otomatik doldurulabilir.
export const REELS_ITEMS: ReelItem[] = [
  {
    id: "reel-1",
    title: "Tek Pasla Maçı Çözen 3 Hücum Kalıbı",
    subtitle: "60 saniyede derbi taktik tahtası",
    sport: "futbol",
    platform: "instagram",
    duration: "0:58",
    views: "42,6B",
    tag: "REELS",
    url: "https://www.instagram.com/1pasabakartv/",
  },
  {
    id: "reel-2",
    title: "Son Çeyrek Savunma Kilidi Nasıl Kuruldu?",
    subtitle: "EuroLeague deplasman kırılma anı",
    sport: "basketbol",
    platform: "instagram",
    duration: "0:46",
    views: "28,1B",
    tag: "ANALİZ",
    url: "https://www.instagram.com/1pasabakartv/",
  },
  {
    id: "reel-3",
    title: "Sultanlar Ligi: Tie-Break Setini Kazandıran Blok",
    subtitle: "File üstü zamanlama dersi",
    sport: "voleybol",
    platform: "youtube",
    duration: "1:12",
    views: "19,4B",
    tag: "SHORTS",
    url: "https://www.youtube.com/@1pasabakartv",
  },
  {
    id: "reel-4",
    title: "Ara Transferde En Mantıklı 3 Hamle",
    subtitle: "Bütçe / performans karşılaştırması",
    sport: "futbol",
    platform: "instagram",
    duration: "0:54",
    views: "51,3B",
    tag: "TRANSFER",
    url: "https://www.instagram.com/1pasabakartv/",
  },
];
