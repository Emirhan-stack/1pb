import type { Sport } from "@/lib/types";

export interface TeamProfile {
  slug: string;
  name: string;
  short: string;
  sport: Sport;
  league: string;
  city: string;
  stadium: string;
  primaryColor: string;
  secondaryColor: string;
  tagline: string;
  founded: string;
  matchKeywords: string[];
}

export const TEAMS: TeamProfile[] = [
  {
    slug: "galatasaray",
    name: "Galatasaray",
    short: "GS",
    sport: "futbol",
    league: "Trendyol Süper Lig",
    city: "İstanbul",
    stadium: "RAMS Park",
    primaryColor: "#FDB912",
    secondaryColor: "#A90432",
    tagline: "Yüksek pres, derbi gündemi, transfer radarı ve kadro analizleri.",
    founded: "1905",
    matchKeywords: ["galatasaray", "gs"],
  },
  {
    slug: "fenerbahce",
    name: "Fenerbahçe",
    short: "FB",
    sport: "futbol",
    league: "Trendyol Süper Lig",
    city: "İstanbul",
    stadium: "Ülker Stadyumu",
    primaryColor: "#FFED00",
    secondaryColor: "#002D72",
    tagline: "Süper Lig yarışı, fikstür, son dakika haberler ve transfer başlıkları.",
    founded: "1907",
    matchKeywords: ["fenerbahçe", "fenerbahce", "fb"],
  },
  {
    slug: "besiktas",
    name: "Beşiktaş",
    short: "BJK",
    sport: "futbol",
    league: "Trendyol Süper Lig",
    city: "İstanbul",
    stadium: "Tüpraş Stadyumu",
    primaryColor: "#FFFFFF",
    secondaryColor: "#111111",
    tagline: "Kartal'ın maç önü notları, puan durumu ve ara transfer dosyaları.",
    founded: "1903",
    matchKeywords: ["beşiktaş", "besiktas", "bjk"],
  },
  {
    slug: "trabzonspor",
    name: "Trabzonspor",
    short: "TS",
    sport: "futbol",
    league: "Trendyol Süper Lig",
    city: "Trabzon",
    stadium: "Papara Park",
    primaryColor: "#800020",
    secondaryColor: "#3BB9FF",
    tagline: "Bordo-mavili gündem, genç oyuncu gelişimi ve lig performans kartları.",
    founded: "1967",
    matchKeywords: ["trabzonspor", "ts"],
  },
  {
    slug: "anadolu-efes",
    name: "Anadolu Efes",
    short: "EFS",
    sport: "basketbol",
    league: "EuroLeague / BSL",
    city: "İstanbul",
    stadium: "Basketbol Gelişim Merkezi",
    primaryColor: "#003882",
    secondaryColor: "#E31B23",
    tagline: "EuroLeague çift maç haftaları, kısa rotasyonu ve savunma analizleri.",
    founded: "1976",
    matchKeywords: ["anadolu efes", "efes", "efs"],
  },
  {
    slug: "fenerbahce-beko",
    name: "Fenerbahçe Beko",
    short: "FBB",
    sport: "basketbol",
    league: "EuroLeague / BSL",
    city: "İstanbul",
    stadium: "Ülker Spor ve Etkinlik Salonu",
    primaryColor: "#FFED00",
    secondaryColor: "#002D72",
    tagline: "BSL liderlik yarışı, EuroLeague maç sonları ve oyuncu istatistikleri.",
    founded: "1913",
    matchKeywords: ["fenerbahçe beko", "fenerbahce beko", "fbb"],
  },
  {
    slug: "vakifbank",
    name: "VakıfBank",
    short: "VB",
    sport: "voleybol",
    league: "Vodafone Sultanlar Ligi",
    city: "İstanbul",
    stadium: "VakıfBank Spor Sarayı",
    primaryColor: "#F5B800",
    secondaryColor: "#141414",
    tagline: "File üstü dominasyon, Şampiyonlar Ligi haftası ve transfer gelişmeleri.",
    founded: "1986",
    matchKeywords: ["vakıfbank", "vakifbank", "vb"],
  },
  {
    slug: "eczacibasi",
    name: "Eczacıbaşı Dynavit",
    short: "ECZ",
    sport: "voleybol",
    league: "Vodafone Sultanlar Ligi",
    city: "İstanbul",
    stadium: "Eczacıbaşı Spor Salonu",
    primaryColor: "#FF6A00",
    secondaryColor: "#1C1C1C",
    tagline: "Sultanlar Ligi zirve mücadelesi, set analizleri ve maç takvimi.",
    founded: "1966",
    matchKeywords: ["eczacıbaşı", "eczacibasi", "ecz"],
  },
  {
    slug: "fenerbahce-medicana",
    name: "Fenerbahçe Medicana",
    short: "FBM",
    sport: "voleybol",
    league: "Vodafone Sultanlar Ligi",
    city: "İstanbul",
    stadium: "Burhan Felek Vestel Voleybol Salonu",
    primaryColor: "#FFED00",
    secondaryColor: "#002D72",
    tagline: "Servis serileri, Avrupa sınavları ve Sultanlar Ligi liderlik takibi.",
    founded: "1927",
    matchKeywords: ["fenerbahçe medicana", "fenerbahce medicana", "fbm"],
  },
];

export function getTeamBySlug(slug: string): TeamProfile | undefined {
  return TEAMS.find((team) => team.slug === slug);
}
