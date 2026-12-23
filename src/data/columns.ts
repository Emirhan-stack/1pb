import type { Sport } from "@/lib/types";

export interface EditorialColumn {
  id: string;
  articleSlug: string;
  title: string;
  excerpt: string;
  authorName: string;
  authorRole: string;
  authorInitials: string;
  authorGradient: string;
  sport: Sport;
  publishedLabel: string;
  readTime: string;
  tag: string;
}

// Örnek köşe yazıları — /admin paneli ve Supabase bağlandığında gerçek yazar içerikleriyle değişir.
export const EDITORIAL_COLUMNS: EditorialColumn[] = [
  {
    id: "col-1",
    articleSlug: "derbi-oncesi-orta-saha-presi-taktik-analizi",
    title: "Topa Sahip Olmak Yetmiyor: İlk 5 Saniye Presi",
    excerpt:
      "Modern derbilerde maçı pas sayısı değil, top kaybedildiği anda kurulan baskı üçgeni kazanıyor.",
    authorName: "1pasabakar Taktik",
    authorRole: "Futbol Analiz Masası",
    authorInitials: "1T",
    authorGradient: "linear-gradient(135deg, #54F514, #0A1D8F)",
    sport: "futbol",
    publishedLabel: "Bugün",
    readTime: "4 dk",
    tag: "KÖŞE YAZISI",
  },
  {
    id: "col-2",
    articleSlug: "euroleague-deplasman-savunmasi-ve-ikili-oyunlar",
    title: "Parkede Sabır Oyunu: Son Çeyrek Savunma Kimyası",
    excerpt:
      "EuroLeague'de deplasman galibiyetleri artık hücum patlamasından çok doğru eşleşme değiştirmekten geçiyor.",
    authorName: "1pasabakar Basket",
    authorRole: "Basketbol Editörü",
    authorInitials: "1B",
    authorGradient: "linear-gradient(135deg, #FF9838, #7C2D12)",
    sport: "basketbol",
    publishedLabel: "Bugün",
    readTime: "3 dk",
    tag: "ÖZEL DOSYA",
  },
  {
    id: "col-3",
    articleSlug: "sultanlar-liginde-zirve-yarisi-blok-istatistikleri",
    title: "Filede Mikro Detaylar: Servis Ritmi ve Blok Okuma",
    excerpt:
      "Sultanlar Ligi'nde ilk üç sıradaki farkı belirleyen şey hücum gücü kadar servis karşılamadaki soğukkanlılık.",
    authorName: "1pasabakar Voleybol",
    authorRole: "Voleybol Analiz",
    authorInitials: "1V",
    authorGradient: "linear-gradient(135deg, #00D4FF, #0F5BFF)",
    sport: "voleybol",
    publishedLabel: "Dün",
    readTime: "3 dk",
    tag: "ANALİZ",
  },
];
