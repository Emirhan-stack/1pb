import type { Sport } from "@/lib/types";

export interface QuizQuestion {
  id: string;
  sport: Sport;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    sport: "futbol",
    question: "2000 UEFA Kupası finalinde Galatasaray hangi İngiliz ekibini penaltılarla mağlup etti?",
    options: ["Liverpool", "Arsenal", "Leeds United", "Manchester United"],
    correctIndex: 1,
    explanation: "Galatasaray, Kopenhag'daki finalde Arsenal'i penaltılarda 4-1 yenerek kupayı kazandı.",
  },
  {
    id: "q2",
    sport: "basketbol",
    question: "Türkiye'ye erkekler kulüp düzeyindeki ilk EuroLeague şampiyonluğunu hangi takım getirdi?",
    options: ["Anadolu Efes", "Fenerbahçe", "Galatasaray", "Beşiktaş"],
    correctIndex: 1,
    explanation: "Fenerbahçe, 2017'de İstanbul'da oynanan Final Four finalinde Olympiacos'u yenerek ilk kupayı kazandı.",
  },
  {
    id: "q3",
    sport: "voleybol",
    question: "Voleybolda bir takım aynı sette en fazla kaç pas (temas) yapabilir? (Blok hariç)",
    options: ["2", "3", "4", "5"],
    correctIndex: 1,
    explanation: "Blok dokunuşu hariç her takımın topu karşı sahaya göndermek için maksimum 3 temas hakkı vardır.",
  },
  {
    id: "q4",
    sport: "futbol",
    question: "Süper Lig tarihinde 1988-89 sezonunu 103 golle tamamlayarak rekor kıran şampiyon takım hangisidir?",
    options: ["Beşiktaş", "Galatasaray", "Fenerbahçe", "Trabzonspor"],
    correctIndex: 2,
    explanation: "Fenerbahçe, 1988-89 sezonunu 103 gol atarak tarihi rekorla şampiyon tamamladı.",
  },
  {
    id: "q5",
    sport: "basketbol",
    question: "NBA'de şampiyonluk kazanan ve All-Star seçilen ilk Türk basketbolcu kimdir?",
    options: ["Hidayet Türkoğlu", "Ersan İlyasova", "Mehmet Okur", "Mirsad Türkcan"],
    correctIndex: 2,
    explanation: "Mehmet Okur, 2004'te Detroit Pistons ile şampiyon oldu ve 2007'de Utah Jazz ile All-Star seçildi.",
  },
  {
    id: "q6",
    sport: "voleybol",
    question: "Kadın voleybolunda tie-break (5. set) kaç sayı üzerinden oynanır?",
    options: ["11", "15", "21", "25"],
    correctIndex: 1,
    explanation: "İlk dört set 25, karar seti (tie-break) ise en az 2 farkla 15 sayıda biter.",
  },
  {
    id: "q7",
    sport: "futbol",
    question: "Dünya Kupası tarihinde en fazla şampiyonluk kazanan ülke hangisidir?",
    options: ["Almanya", "Arjantin", "İtalya", "Brezilya"],
    correctIndex: 3,
    explanation: "Brezilya 5 kez Dünya Kupası'nı kaldırarak bu alanda rekoru elinde tutuyor.",
  },
  {
    id: "q8",
    sport: "voleybol",
    question: "A Milli Kadın Voleybol Takımımızın 2023'te kazandığı ilk Avrupa Şampiyonluğu finalinde rakibi kimdi?",
    options: ["İtalya", "Sırbistan", "Polonya", "Hollanda"],
    correctIndex: 1,
    explanation: "Filenin Sultanları, Brüksel'deki tarihi finalde Sırbistan'ı 3-2 yenerek şampiyon oldu.",
  },
  {
    id: "q9",
    sport: "basketbol",
    question: "Basketbolda hücum süresi (şut saati) toplam kaç saniyedir?",
    options: ["20 saniye", "24 saniye", "28 saniye", "30 saniye"],
    correctIndex: 1,
    explanation: "Bir takımın şut kullanmak için 24 saniye süresi vardır (hücum ribaundu sonrası 14 saniyeye sıfırlanır).",
  },
  {
    id: "q10",
    sport: "futbol",
    question: "Şampiyonlar Ligi tarihinde en çok gol atan futbolcu kimdir?",
    options: ["Lionel Messi", "Robert Lewandowski", "Cristiano Ronaldo", "Karim Benzema"],
    correctIndex: 2,
    explanation: "Cristiano Ronaldo, UEFA Şampiyonlar Ligi tarihinin en skorer oyuncusudur.",
  },
  {
    id: "q11",
    sport: "voleybol",
    question: "Voleybolda farklı renkte forma giyen ve savunma uzmanı olan oyuncuya ne ad verilir?",
    options: ["Pasör", "Orta Oyuncu", "Libero", "Smaçör"],
    correctIndex: 2,
    explanation: "Libero arka alanda savunma ve manşet görevini üstlenir; servis atamaz ve ön alanda hücum tamamlayamaz.",
  },
  {
    id: "q12",
    sport: "basketbol",
    question: "Anadolu Efes, hangi iki sezonda üst üste EuroLeague şampiyonu olarak tarihi başarıya imza attı?",
    options: ["2019 & 2020", "2020 & 2021", "2021 & 2022", "2022 & 2023"],
    correctIndex: 2,
    explanation: "Ergin Ataman yönetimindeki Anadolu Efes, 2021 (Köln) ve 2022 (Belgrad) yıllarında üst üste şampiyon oldu.",
  },
  {
    id: "q13",
    sport: "futbol",
    question: "UEFA Euro 2008'de Türkiye'yi yarı finale taşıyan unutulmaz geri dönüş serisinde çeyrek finalde hangi ülke elendi?",
    options: ["Çekya", "Hırvatistan", "İsviçre", "Almanya"],
    correctIndex: 1,
    explanation: "Semih Şentürk'ün 120+2'deki golüyle uzatmadan penaltılara giden maçta Türkiye, Hırvatistan'ı eledi.",
  },
  {
    id: "q14",
    sport: "basketbol",
    question: "NBA tarihinde bir maçta 100 sayı atarak kırılması zor bir rekora imza atan efsane kimdir?",
    options: ["Michael Jordan", "Kobe Bryant", "Wilt Chamberlain", "Kareem Abdul-Jabbar"],
    correctIndex: 2,
    explanation: "Wilt Chamberlain, 1962 yılında Philadelphia Warriors formasıyla 100 sayı kaydetti.",
  },
  {
    id: "q15",
    sport: "futbol",
    question: "Futbolda bir kaleci geri pası eliyle kontrol ederse hakem hangi kararı verir?",
    options: ["Penaltı", "Direkt serbest vuruş", "Endirekt serbest vuruş", "Köşe vuruşu"],
    correctIndex: 2,
    explanation: "Kalecinin ayakla bilinçli verilen geri pası elle tutması endirekt serbest vuruşla cezalandırılır.",
  },
];
