import type { Sport } from "@/lib/types";

export interface CareerPuzzle {
  id: string;
  name: string;
  acceptedAnswers: string[];
  sport: Sport;
  nationality: string;
  position: string;
  hint: string;
  era: string;
  clubs: { name: string; years: string }[];
}

export const CAREER_PUZZLES: CareerPuzzle[] = [
  {
    id: "sneijder",
    name: "Wesley Sneijder",
    acceptedAnswers: ["wesley sneijder", "sneijder", "sneyder"],
    sport: "futbol",
    nationality: "Hollanda",
    position: "Ofansif Orta Saha",
    hint: "2010'da Inter ile üçleme yaptı, İstanbul'da uzaktan füzeleriyle efsaneleşti.",
    era: "2002 – 2019",
    clubs: [
      { name: "Ajax", years: "2002–2007" },
      { name: "Real Madrid", years: "2007–2009" },
      { name: "Inter", years: "2009–2013" },
      { name: "Galatasaray", years: "2013–2017" },
      { name: "Nice", years: "2017–2018" },
      { name: "Al-Gharafa", years: "2018–2019" },
    ],
  },
  {
    id: "alex",
    name: "Alex de Souza",
    acceptedAnswers: ["alex", "alex de souza", "alexsandro de souza"],
    sport: "futbol",
    nationality: "Brezilya",
    position: "On Numara",
    hint: "Kadıköy'de heykeli dikildi; Süper Lig'de iki kez gol kralı oldu.",
    era: "1995 – 2014",
    clubs: [
      { name: "Coritiba", years: "1995–1997" },
      { name: "Palmeiras", years: "1997–2000" },
      { name: "Cruzeiro", years: "2001–2004" },
      { name: "Fenerbahçe", years: "2004–2012" },
      { name: "Coritiba", years: "2013–2014" },
    ],
  },
  {
    id: "drogba",
    name: "Didier Drogba",
    acceptedAnswers: ["didier drogba", "drogba"],
    sport: "futbol",
    nationality: "Fildişi Sahili",
    position: "Santrafor",
    hint: "2012 Şampiyonlar Ligi finalinde hem gol attı hem de kupayı getiren penaltıyı çevirdi.",
    era: "1998 – 2018",
    clubs: [
      { name: "Le Mans", years: "1998–2002" },
      { name: "Guingamp", years: "2002–2003" },
      { name: "Marseille", years: "2003–2004" },
      { name: "Chelsea", years: "2004–2012" },
      { name: "Shanghai Shenhua", years: "2012–2013" },
      { name: "Galatasaray", years: "2013–2014" },
      { name: "Chelsea", years: "2014–2015" },
      { name: "Montreal Impact", years: "2015–2016" },
    ],
  },
  {
    id: "turkoglu",
    name: "Hidayet Türkoğlu",
    acceptedAnswers: ["hidayet turkoglu", "hidayet türkoğlu", "hido", "turkoglu", "türkoğlu"],
    sport: "basketbol",
    nationality: "Türkiye",
    position: "Kısa Forvet",
    hint: "2008'de NBA'de En Çok Gelişme Gösteren Oyuncu (MIP) ödülünü kazandı.",
    era: "1996 – 2015",
    clubs: [
      { name: "Efes Pilsen", years: "1996–2000" },
      { name: "Sacramento Kings", years: "2000–2003" },
      { name: "San Antonio Spurs", years: "2003–2004" },
      { name: "Orlando Magic", years: "2004–2009" },
      { name: "Toronto Raptors", years: "2009–2010" },
      { name: "Phoenix Suns", years: "2010" },
      { name: "Orlando Magic", years: "2010–2013" },
      { name: "LA Clippers", years: "2014–2015" },
    ],
  },
  {
    id: "hagi",
    name: "Gheorghe Hagi",
    acceptedAnswers: ["gheorghe hagi", "hagi"],
    sport: "futbol",
    nationality: "Romanya",
    position: "On Numara",
    hint: "Hem Real Madrid hem Barcelona forması giydi; UEFA Kupası zaferinin mimarıydı.",
    era: "1982 – 2001",
    clubs: [
      { name: "Steaua Bükreş", years: "1987–1990" },
      { name: "Real Madrid", years: "1990–1992" },
      { name: "Brescia", years: "1992–1994" },
      { name: "Barcelona", years: "1994–1996" },
      { name: "Galatasaray", years: "1996–2001" },
    ],
  },
  {
    id: "neslihan",
    name: "Neslihan Demir",
    acceptedAnswers: ["neslihan demir", "neslihan", "neslihan darnel", "neslihan demir guler", "neslihan demir güler"],
    sport: "voleybol",
    nationality: "Türkiye",
    position: "Pasör Çaprazı",
    hint: "Türk voleybolunun \"Demir Leydi\"si; 2012 Londra Olimpiyatları'nda bayrak taşıyıcımızdı.",
    era: "1998 – 2018",
    clubs: [
      { name: "Yeşilyurt", years: "1998–2002" },
      { name: "VakıfBank", years: "2002–2006" },
      { name: "Tenerife Marichal", years: "2006–2008" },
      { name: "VakıfBank", years: "2008–2010" },
      { name: "Eczacıbaşı", years: "2010–2017" },
      { name: "Galatasaray", years: "2017–2018" },
    ],
  },
  {
    id: "okur",
    name: "Mehmet Okur",
    acceptedAnswers: ["mehmet okur", "okur", "memo"],
    sport: "basketbol",
    nationality: "Türkiye",
    position: "Pivot / Uzun Forvet",
    hint: "NBA şampiyonluğu yaşayan ve All-Star seçilen ilk Türk basketbolcudur.",
    era: "1997 – 2012",
    clubs: [
      { name: "Tofaş", years: "1997–2000" },
      { name: "Efes Pilsen", years: "2000–2002" },
      { name: "Detroit Pistons", years: "2002–2004" },
      { name: "Utah Jazz", years: "2004–2011" },
      { name: "New Jersey Nets", years: "2011–2012" },
    ],
  },
  {
    id: "melo",
    name: "Felipe Melo",
    acceptedAnswers: ["felipe melo", "melo"],
    sport: "futbol",
    nationality: "Brezilya",
    position: "Ön Libero",
    hint: "\"Pitbull\" lakabıyla tanındı; Türkiye sonrası Brezilya'da Copa Libertadores kazandı.",
    era: "2001 – 2024",
    clubs: [
      { name: "Fiorentina", years: "2008–2009" },
      { name: "Juventus", years: "2009–2011" },
      { name: "Galatasaray", years: "2011–2015" },
      { name: "Inter", years: "2015–2017" },
      { name: "Palmeiras", years: "2017–2021" },
      { name: "Fluminense", years: "2022–2024" },
    ],
  },
];
