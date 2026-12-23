import type { NewsArticle } from "@/lib/types";

// Örnek demo içerikler — Supabase / CMS bağlandığında dinamik API verisiyle değiştirilecektir.
export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: "derbi-oncesi-orta-saha-presi-taktik-analizi",
    title: "Derbi Öncesi Kritik Düğüm: Orta Saha Presi Maçı Nasıl Çözer?",
    summary:
      "İlk 20 dakikadaki geçiş oyunları, kenar beklerin içe kat etme dengesi ve duran top organizasyonları derbinin skor tabelasını belirleyecek üç ana başlık olarak öne çıkıyor.",
    content: [
      "Haftanın en çok konuşulan karşılaşmasında teknik ekiplerin oyun planı, topa sahip olma oranından çok ilk beş saniyedeki geri kazanım temposu üzerine kuruluyor.",
      "İç saha ekibi önde baskıyla rakip stoperleri uzun topa zorlamayı hedeflerken, konuk takım üçüncü bölgede daralan hatlarla hızlı kenar çıkışları arayacak. Özellikle altı numara pozisyonunun arkada bıraktığı boşluklar, maçın kırılma anlarına aday.",
      "İstatistiksel açıdan son beş haftanın verilerine bakıldığında her iki takımın da maç başına ortalama 1,8 net geçiş fırsatı ürettiği görülüyor. İlk golün duran toptan gelmesi halinde oyun temposunun ciddi biçimde yükseleceği öngörülüyor.",
      "1pasabakar analiz ekibi olarak maç öncesi kadro tercihlerini, olası hamleleri ve maç sonu verilerini anlık kartlarla paylaşacağız.",
    ],
    sport: "futbol",
    category: "Taktik Analiz",
    league: "Süper Lig",
    author: "1pasabakar Editör",
    publishedAt: "2026-12-22T15:30:00+03:00",
    relativeTime: "24 dk önce",
    readTime: "3 dk okuma",
    featured: true,
    trending: true,
    views: "18,4B",
    accentLabel: "HAFTANIN ANALİZİ",
  },
  {
    slug: "euroleague-deplasman-savunmasi-ve-ikili-oyunlar",
    title: "EuroLeague Haftası: İkinci Yarı Savunma Sertliği Fark Yarattı",
    summary:
      "Son çeyrekte değişen savunma eşleşmeleri ve kısaların ikili oyun tercihleri, zorlu deplasmandan kritik bir galibiyet çıkmasını sağladı.",
    content: [
      "Üçüncü periyodun ortasına kadar dengede ilerleyen mücadelede kenardan gelen enerji oyuncularının baskısı ritmi tamamen değiştirdi.",
      "Boyalı alan savunmasında erken yardım getirmek yerine pas kanallarını kapatma stratejisi, ev sahibi ekibin dış şut yüzdesini son 10 dakikada belirgin şekilde düşürdü.",
      "Hücum tarafında ise sabırlı top dolaşımı ve köşe üçlüklerinden gelen sayılar skor üstünlüğünü kalıcı hale getirdi.",
    ],
    sport: "basketbol",
    category: "Maç Özeti",
    league: "EuroLeague",
    author: "1pasabakar Basket",
    publishedAt: "2026-12-22T14:40:00+03:00",
    relativeTime: "1 sa önce",
    readTime: "2 dk okuma",
    trending: true,
    views: "11,2B",
    accentLabel: "EUROLEAGUE",
  },
  {
    slug: "sultanlar-liginde-zirve-yarisi-blok-istatistikleri",
    title: "Sultanlar Ligi'nde Zirve Ateşi: File Üstü Dominant Performans",
    summary:
      "Kritik set sonlarında arka arkaya gelen bloklar ve etkili servis serileri, lig sıralamasının üst basamaklarını yeniden şekillendirdi.",
    content: [
      "Sezonun ilk yarısı tamamlanırken zirve mücadelesi her hafta daha da sıkışıyor. Özellikle tie-break setlerinde gösterilen servis karşılama istikrarı maçları doğrudan çözüyor.",
      "Haftanın öne çıkan karşılaşmasında orta oyuncuların hızlı hücumlara verdiği tepki ve çift blok yerleşimi belirleyici oldu.",
      "Takımlar şimdi önümüzdeki Avrupa kupası mesaisi için rotasyon planlarını şekillendirmeye odaklanmış durumda.",
    ],
    sport: "voleybol",
    category: "Lig Gündemi",
    league: "Sultanlar Ligi",
    author: "1pasabakar Voleybol",
    publishedAt: "2026-12-22T13:15:00+03:00",
    relativeTime: "3 sa önce",
    readTime: "3 dk okuma",
    trending: true,
    views: "9,6B",
    accentLabel: "SULTANLAR LİGİ",
  },
  {
    slug: "kis-transfer-donemi-sol-bek-ve-kanat-arayisi",
    title: "Ara Transfer Masası: Sol Bek ve Dinamik Kanat Önceliği",
    summary:
      "Süper Lig kulüpleri devre arası penceresi öncesi bütçe dengesini koruyarak satın alma opsiyonlu kiralık formüllerine yöneliyor.",
    content: [
      "Avrupa'nın beş büyük liginde süre bulmakta zorlanan genç oyuncular, devre arası döneminde Türk kulüplerinin radarındaki ilk sırayı alıyor.",
      "Teknik heyetlerin ortak talebi ise adaptasyon süresi kısa, tempo gücü yüksek ve çok yönlü savunma-hücum katkısı verebilen profiller.",
      "Transfer Radarı sayfamızdan güvenilirlik puanı ve güncel durum etiketleriyle tüm gelişmeleri takip edebilirsiniz.",
    ],
    sport: "futbol",
    category: "Transfer",
    league: "Transfer Radarı",
    author: "1pasabakar Editör",
    publishedAt: "2026-12-22T12:00:00+03:00",
    relativeTime: "4 sa önce",
    readTime: "2 dk okuma",
    views: "14,9B",
    accentLabel: "TRANSFER",
  },
  {
    slug: "bsl-haftanin-genc-oyuncusu-ve-asist-liderligi",
    title: "BSL'de Yükselen Grafik: Genç Guardların Oyun Kurulumu",
    summary:
      "Top kaybını minimumda tutup yüksek tempoda doğru pası bulan genç oyun kurucular, ligin izlenmesi en keyifli hikâyesine dönüşüyor.",
    content: [
      "Basketbol Süper Ligi'nde bu sezon yerli rotasyonda süre alan genç isimlerin karar kalitesi dikkat çekici biçimde yükseldi.",
      "Özellikle hızlı hücumlarda tek pasla bitiriciyi bulma oranı, takımların maç başına skor verimliliğini yukarı çekiyor.",
    ],
    sport: "basketbol",
    category: "Oyuncu Dosyası",
    league: "BSL",
    author: "1pasabakar Basket",
    publishedAt: "2026-12-22T10:30:00+03:00",
    relativeTime: "6 sa önce",
    readTime: "3 dk okuma",
    views: "7,1B",
    accentLabel: "ÖNE ÇIKAN",
  },
  {
    slug: "efeler-liginde-avrupa-prova-haftasi",
    title: "Efeler Ligi'nde Tempo Yükseliyor: Avrupa Öncesi Son Prova",
    summary:
      "Hafta içi oynanacak kıta sınavları öncesi ligdeki servis-manşet dengesini oturtan ekipler moral depoladı.",
    content: [
      "Zorlu fikstür sıkışıklığında geniş kadro derinliğine sahip takımlar öne çıkarken, genç pasörlerin cesur hücum dağıtımları alkış topladı.",
      "Servis çizgisinden elde edilen doğrudan sayılar son haftada maçların üç sette mi yoksa beş sette mi biteceğini belirleyen temel gösterge oldu.",
    ],
    sport: "voleybol",
    category: "Analiz",
    league: "Efeler Ligi",
    author: "1pasabakar Voleybol",
    publishedAt: "2026-12-22T09:10:00+03:00",
    relativeTime: "8 sa önce",
    readTime: "2 dk okuma",
    views: "5,4B",
    accentLabel: "EFELER LİGİ",
  },
  {
    slug: "bes-buyuk-ligden-haftanin-en-carpici-istatistikleri",
    title: "Avrupa'nın 5 Büyük Liginden Haftanın En Çarpıcı 5 Rakamı",
    summary:
      "Premier Lig'deki duran top rekorundan Serie A'daki savunma serisine kadar öne çıkan verileri tek kartta topladık.",
    content: [
      "İngiltere'de geçiş hücumlarından gelen gol yüzdesi sezon rekoruna yaklaşırken, İspanya'da yüksek presle kazanılan topların şuta dönüşme oranı öne çıkıyor.",
      "Almanya'da kanat beklerin asist katkısı zirvede; İtalya'da ise liderlik yarışındaki ekipler kalesini gole kapatmada örnek bir istikrar sergiliyor.",
    ],
    sport: "futbol",
    category: "Avrupa",
    league: "5 Büyük Lig",
    author: "1pasabakar Veri",
    publishedAt: "2026-12-21T22:00:00+03:00",
    relativeTime: "19 sa önce",
    readTime: "4 dk okuma",
    views: "12,8B",
    accentLabel: "VERİ KARTI",
  },
];

export function getArticleBySlug(slug: string): NewsArticle | undefined {
  return NEWS_ARTICLES.find((article) => article.slug === slug);
}

export function getRelatedArticles(
  currentSlug: string,
  sport: NewsArticle["sport"],
  limit = 3
): NewsArticle[] {
  const sameSport = NEWS_ARTICLES.filter(
    (a) => a.slug !== currentSlug && a.sport === sport
  );
  const others = NEWS_ARTICLES.filter(
    (a) => a.slug !== currentSlug && a.sport !== sport
  );
  return [...sameSport, ...others].slice(0, limit);
}
