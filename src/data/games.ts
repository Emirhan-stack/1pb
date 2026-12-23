import type { GameModule, LeaderboardEntry, PollData } from "@/lib/types";

/**
 * Modüler oyun kayıt defteri.
 * Yeni bir oyun eklendiğinde buraya bir kayıt açıp `status: "aktif"` ve `href` vermek
 * Oyunlar vitrini ve ana sayfa şeridini otomatik günceller.
 */
export const GAME_MODULES: GameModule[] = [
  {
    id: "gunun-oyuncusu",
    title: "Kariyerden Tahmin",
    subtitle: "Oynadığı kulüplerden gizli sporcuyu bul",
    description:
      "Wordle tarzı kariyer bulmacası: Futbol, basketbol ve voleybol efsanelerini kulüp geçmişi ve ipuçlarıyla tahmin et, serini büyüt!",
    sportScope: "Tümü",
    formatTag: "CANLI OYNA",
    status: "aktif",
    duration: "2 dk",
    xpReward: 120,
    iconKey: "search",
    href: "/oyunlar/kariyer-tahmin",
  },
  {
    id: "60-sn-quiz",
    title: "60 Saniye Sprint",
    subtitle: "Seri spor sorularıyla zamana karşı yarış",
    description:
      "Süper Lig, EuroLeague ve Sultanlar Ligi sorularına arka arkaya doğru yanıt ver, kombo çarpanını katla ve rekorunu kır.",
    sportScope: "Tümü",
    formatTag: "CANLI OYNA",
    status: "aktif",
    duration: "60 sn",
    xpReward: 100,
    iconKey: "zap",
    href: "/oyunlar/sprint-quiz",
  },
  {
    id: "skor-tahmin",
    title: "1Pas Tahmin Ligi",
    subtitle: "Haftalık maç skorlarını bil, zirveye çık",
    description:
      "Derbi ve haftanın öne çıkan futbol, basketbol ve voleybol maçlarına skor tahmini gir; kuponunu tek tıkla paylaş!",
    sportScope: "Tümü",
    formatTag: "CANLI OYNA",
    status: "aktif",
    duration: "1 dk / gün",
    xpReward: 150,
    iconKey: "trophy",
    href: "/oyunlar/skor-tahmin",
  },
  {
    id: "pas-grid",
    title: "İki Takım Grid",
    subtitle: "3×3 tabloda ortak oyuncuları yakala",
    description:
      "Galatasaray, Fenerbahçe ve Beşiktaş ile Inter, Real Madrid, Barcelona ortak isimlerini bul; sonucunu tek tıkla paylaş!",
    sportScope: "Futbol",
    formatTag: "CANLI OYNA",
    status: "aktif",
    duration: "3 dk",
    xpReward: 140,
    iconKey: "grid",
    href: "/oyunlar/pas-grid",
  },
  {
    id: "kim-daha-fazla",
    title: "Hangisi Daha Fazla?",
    subtitle: "Gol, sayı, bonservis veya kupa karşılaştırması",
    description:
      "Ekrana gelen iki sporcu veya kulüpten hangisinin daha yüksek istatistiğe sahip olduğunu seç, rekor seriyi kır.",
    sportScope: "Tümü",
    formatTag: "Seri Oyun",
    status: "planlandi",
    duration: "Sınırsız",
    xpReward: 80,
    iconKey: "scale",
  },
  {
    id: "ilk-11-kur",
    title: "Bütçeyle Kadro Kur",
    subtitle: "Sınırlı bütçeyle haftanın 11'ini seç",
    description:
      "Verilen sanal bütçeyle haftanın en verimli kadrosunu oluştur ve arkadaş grubuna özel mini ligde yarış.",
    sportScope: "Futbol",
    formatTag: "Strateji",
    status: "planlandi",
    duration: "4 dk",
    xpReward: 200,
    iconKey: "shield",
  },
];

export const LEADERBOARD_DEMO: LeaderboardEntry[] = [
  { rank: 1, handle: "@pasustasi_34", favoriteTeam: "GS", points: 2480, streak: 14 },
  { rank: 2, handle: "@kadikoy_analiz", favoriteTeam: "FB", points: 2310, streak: 11 },
  { rank: 3, handle: "@kartal_taktik", favoriteTeam: "BJK", points: 2195, streak: 9 },
  { rank: 4, handle: "@parke_efendisi", favoriteTeam: "EFS", points: 2040, streak: 8 },
  { rank: 5, handle: "@file_ustasi", favoriteTeam: "VB", points: 1925, streak: 7 },
];

export const COMMUNITY_POLL: PollData = {
  id: "poll-mvp-2",
  sport: "futbol",
  question: "Bir sonraki yayına girecek oyun hangisi olsun?",
  options: [
    { id: "tahmin", label: "Haftalık Skor Tahmin Ligi", votes: 148 },
    { id: "grid", label: "İki Takımda Oynayanlar (Grid)", votes: 174 },
    { id: "higher", label: "Hangisi Daha Fazla? (İstatistik)", votes: 112 },
    { id: "kadro", label: "Bütçeyle İlk 11 Kur", votes: 95 },
  ],
};
