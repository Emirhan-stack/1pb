import { STANDINGS_BY_SPORT } from "@/data/matches";
import type { Sport, StandingRow } from "./types";
import { isSupabaseConfigured, supabaseSelect } from "./supabase";
import { getTeamLogoLookup, type TeamLogoLookup } from "./teams";

interface SupabaseStandingRow {
  sport: Sport;
  league: string;
  season: string;
  rank: number;
  team_name: string;
  team_short: string;
  played: number;
  won: number;
  drawn: number | null;
  lost: number;
  diff: string;
  points: number;
  form: string[] | null;
}

export interface LiveStandingsGroup {
  id: string;
  label: string;
  sport: Sport;
  league: string;
  hasDraw: boolean;
  isLive: boolean;
  rows: StandingRow[];
}

const EURO_LEAGUES = [
  { id: "premier-lig", label: "Premier Lig", league: "Premier Lig" },
  { id: "la-liga", label: "La Liga", league: "La Liga" },
  { id: "serie-a", label: "Serie A", league: "Serie A" },
  { id: "bundesliga", label: "Bundesliga", league: "Bundesliga" },
  { id: "ligue-1", label: "Ligue 1", league: "Ligue 1" },
] as const;

function mapRow(r: SupabaseStandingRow, logos: TeamLogoLookup): StandingRow {
  return {
    rank: r.rank,
    team: r.team_name,
    short: r.team_short,
    logoUrl: logos.resolve(r.team_name, r.team_short),
    played: r.played,
    won: r.won,
    drawn: r.drawn ?? undefined,
    lost: r.lost,
    diff: r.diff,
    points: r.points,
    form: (r.form ?? []).filter(
      (f): f is "G" | "B" | "M" => f === "G" || f === "B" || f === "M"
    ),
  };
}

export async function getLiveStandings(): Promise<LiveStandingsGroup[]> {
  const fallback: LiveStandingsGroup[] = [
    {
      id: "super-lig",
      label: "Süper Lig",
      sport: "futbol",
      league: STANDINGS_BY_SPORT.futbol.league,
      hasDraw: true,
      isLive: false,
      rows: STANDINGS_BY_SPORT.futbol.rows,
    },
    {
      id: "basketbol",
      label: "Basketbol",
      sport: "basketbol",
      league: STANDINGS_BY_SPORT.basketbol.league,
      hasDraw: false,
      isLive: false,
      rows: STANDINGS_BY_SPORT.basketbol.rows,
    },
    {
      id: "voleybol",
      label: "Voleybol",
      sport: "voleybol",
      league: STANDINGS_BY_SPORT.voleybol.league,
      hasDraw: false,
      isLive: false,
      rows: STANDINGS_BY_SPORT.voleybol.rows,
    },
  ];

  if (!isSupabaseConfigured()) return fallback;

  const [{ data, error }, logos] = await Promise.all([
    supabaseSelect<SupabaseStandingRow>(
      "standings",
      "select=sport,league,season,rank,team_name,team_short,played,won,drawn,lost,diff,points,form&order=rank.asc&limit=150"
    ),
    getTeamLogoLookup(),
  ]);

  if (error || !data || data.length === 0) return fallback;

  const grouped = new Map<string, SupabaseStandingRow[]>();
  for (const row of data) {
    const key = `${row.sport}::${row.league}`;
    const list = grouped.get(key) ?? [];
    list.push(row);
    grouped.set(key, list);
  }

  const result: LiveStandingsGroup[] = [];

  // 1) Trendyol Süper Lig
  const trRows = grouped.get("futbol::Trendyol Süper Lig");
  result.push({
    id: "super-lig",
    label: "Süper Lig",
    sport: "futbol",
    league: "Trendyol Süper Lig",
    hasDraw: true,
    isLive: Boolean(trRows && trRows.length > 0),
    rows:
      trRows && trRows.length > 0
        ? trRows.map((r) => mapRow(r, logos))
        : STANDINGS_BY_SPORT.futbol.rows,
  });

  // 2) Avrupa 5 Büyük Lig (football-data.org canlı)
  for (const lg of EURO_LEAGUES) {
    const rows = grouped.get(`futbol::${lg.league}`);
    if (rows && rows.length > 0) {
      result.push({
        id: lg.id,
        label: lg.label,
        sport: "futbol",
        league: lg.league,
        hasDraw: true,
        isLive: true,
        rows: rows.map((r) => mapRow(r, logos)),
      });
    }
  }

  // 3) Basketbol
  const bskRows = grouped.get("basketbol::Basketbol Süper Ligi");
  result.push({
    id: "basketbol",
    label: "Basketbol",
    sport: "basketbol",
    league: "Basketbol Süper Ligi",
    hasDraw: false,
    isLive: Boolean(bskRows && bskRows.length > 0),
    rows:
      bskRows && bskRows.length > 0
        ? bskRows.map((r) => mapRow(r, logos))
        : STANDINGS_BY_SPORT.basketbol.rows,
  });

  // 4) Voleybol
  const volRows = grouped.get("voleybol::Vodafone Sultanlar Ligi");
  result.push({
    id: "voleybol",
    label: "Voleybol",
    sport: "voleybol",
    league: "Vodafone Sultanlar Ligi",
    hasDraw: false,
    isLive: Boolean(volRows && volRows.length > 0),
    rows:
      volRows && volRows.length > 0
        ? volRows.map((r) => mapRow(r, logos))
        : STANDINGS_BY_SPORT.voleybol.rows,
  });

  return result;
}
