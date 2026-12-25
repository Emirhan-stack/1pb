import type { MatchItem, Sport } from "./types";
import { isSupabaseConfigured, supabaseSelect } from "./supabase";
import { getTeamLogoLookup } from "./teams";

interface SupabaseMatchRow {
  external_id: string | null;
  id: string;
  sport: Sport;
  league: string;
  home_name: string;
  home_short: string;
  away_name: string;
  away_short: string;
  home_score: number | null;
  away_score: number | null;
  status: "upcoming" | "live" | "finished";
  time_label: string;
  venue: string | null;
  extra_info: string | null;
}

/**
 * Başka spor API'si bağlanana kadar yalnızca Supabase'teki gerçek
 * football-data.org maçlarını döndürür (örnek/mock maç karıştırmaz).
 */
export async function getLiveMatches(): Promise<MatchItem[]> {
  if (!isSupabaseConfigured()) return [];

  const [{ data, error }, logos] = await Promise.all([
    supabaseSelect<SupabaseMatchRow>(
      "matches",
      "select=id,external_id,sport,league,home_name,home_short,away_name,away_short,home_score,away_score,status,time_label,venue,extra_info&order=kickoff_at.asc.nullslast&limit=50"
    ),
    getTeamLogoLookup(),
  ]);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.external_id || row.id,
    sport: row.sport,
    league: row.league,
    homeTeam: row.home_name,
    homeShort: row.home_short,
    homeLogoUrl: logos.resolve(row.home_name, row.home_short),
    awayTeam: row.away_name,
    awayShort: row.away_short,
    awayLogoUrl: logos.resolve(row.away_name, row.away_short),
    homeScore: row.home_score,
    awayScore: row.away_score,
    status: row.status,
    timeLabel: row.time_label,
    venue: row.venue || row.league,
    extraInfo: row.extra_info ?? undefined,
  }));
}
