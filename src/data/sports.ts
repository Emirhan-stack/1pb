import type { Sport, SportFilter } from "@/lib/types";

export const SPORT_META: Record<
  Sport,
  {
    label: string;
    shortLabel: string;
    colorVar: string;
    bgVar: string;
    ringClass: string;
    textClass: string;
    bgClass: string;
    gradientClass: string;
    leagueTitle: string;
  }
> = {
  futbol: {
    label: "Futbol",
    shortLabel: "FUT",
    colorVar: "var(--sport-futbol)",
    bgVar: "var(--sport-futbol-bg)",
    ringClass: "border-[var(--sport-futbol)]/35",
    textClass: "text-[var(--sport-futbol)]",
    bgClass: "bg-[var(--sport-futbol-bg)]",
    gradientClass: "from-[#0a2e08] via-[#071810] to-[#05080d]",
    leagueTitle: "Trendyol Süper Lig",
  },
  basketbol: {
    label: "Basketbol",
    shortLabel: "BSK",
    colorVar: "var(--sport-basketbol)",
    bgVar: "var(--sport-basketbol-bg)",
    ringClass: "border-[var(--sport-basketbol)]/35",
    textClass: "text-[var(--sport-basketbol)]",
    bgClass: "bg-[var(--sport-basketbol-bg)]",
    gradientClass: "from-[#351806] via-[#1b0f0a] to-[#05080d]",
    leagueTitle: "Basketbol Süper Ligi",
  },
  voleybol: {
    label: "Voleybol",
    shortLabel: "VOL",
    colorVar: "var(--sport-voleybol)",
    bgVar: "var(--sport-voleybol-bg)",
    ringClass: "border-[var(--sport-voleybol)]/35",
    textClass: "text-[var(--sport-voleybol)]",
    bgClass: "bg-[var(--sport-voleybol-bg)]",
    gradientClass: "from-[#052a38] via-[#071526] to-[#05080d]",
    leagueTitle: "Sultanlar Ligi",
  },
};

export const SPORT_FILTERS: { id: SportFilter; label: string }[] = [
  { id: "tumu", label: "Tümü" },
  { id: "futbol", label: "Futbol" },
  { id: "basketbol", label: "Basketbol" },
  { id: "voleybol", label: "Voleybol" },
];
