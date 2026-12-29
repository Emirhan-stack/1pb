export type Sport = "futbol" | "basketbol" | "voleybol";

export type SportFilter = "tumu" | Sport;

export interface NewsArticle {
  slug: string;
  title: string;
  summary: string;
  content: string[];
  sport: Sport;
  category: string;
  league: string;
  author: string;
  publishedAt: string;
  relativeTime: string;
  readTime: string;
  featured?: boolean;
  trending?: boolean;
  views: string;
  accentLabel: string;
  coverUrl?: string;
  coverAlt?: string;
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
}

export interface MatchItem {
  id: string;
  sport: Sport;
  league: string;
  homeTeam: string;
  homeShort: string;
  homeLogoUrl?: string;
  awayTeam: string;
  awayShort: string;
  awayLogoUrl?: string;
  homeScore: number | null;
  awayScore: number | null;
  status: "live" | "upcoming" | "finished";
  timeLabel: string;
  venue: string;
  extraInfo?: string;
}

export interface StandingRow {
  rank: number;
  team: string;
  short: string;
  logoUrl?: string;
  played: number;
  won: number;
  drawn?: number;
  lost: number;
  diff: string;
  points: number;
  form: ("G" | "B" | "M")[];
  zone?: "cl" | "eu" | "playoff" | "down";
}

export interface TransferItem {
  id: string;
  player: string;
  position: string;
  age: number;
  sport: Sport;
  fromClub: string;
  toClub: string;
  fee: string;
  status: "soylenti" | "gorusme" | "resmi";
  reliability: number;
  updatedAt: string;
  note: string;
}

export interface GameModule {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  sportScope: "Tümü" | "Futbol" | "Basketbol" | "Voleybol";
  formatTag: string;
  status: "planlandi" | "tasarim" | "aktif";
  duration: string;
  xpReward: number;
  iconKey: "trophy" | "search" | "grid" | "zap" | "scale" | "shield";
  href?: string;
}

export interface LeaderboardEntry {
  rank: number;
  handle: string;
  favoriteTeam: string;
  points: number;
  streak: number;
}

export interface PollData {
  id: string;
  sport: Sport;
  question: string;
  options: { id: string; label: string; votes: number }[];
}
