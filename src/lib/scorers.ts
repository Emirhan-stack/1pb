import { isSupabaseConfigured, supabaseSelect } from "./supabase";
import { getTeamLogoLookup } from "./teams";

export interface TopScorerRow {
  league: string;
  rank: number;
  playerName: string;
  teamName: string;
  teamShort: string;
  teamLogoUrl?: string;
  goals: number;
  assists: number | null;
  penalties: number | null;
  playedMatches: number | null;
}

export interface ScorersGroup {
  league: string;
  rows: TopScorerRow[];
}

interface SupabaseScorerRow {
  league: string;
  rank: number;
  player_name: string;
  team_name: string;
  team_short: string;
  goals: number;
  assists: number | null;
  penalties: number | null;
  played_matches: number | null;
}

export async function getLiveScorers(): Promise<ScorersGroup[]> {
  if (!isSupabaseConfigured()) return [];

  const [{ data, error }, logos] = await Promise.all([
    supabaseSelect<SupabaseScorerRow>(
      "top_scorers",
      "select=league,rank,player_name,team_name,team_short,goals,assists,penalties,played_matches&order=rank.asc&limit=40"
    ),
    getTeamLogoLookup(),
  ]);

  if (error || !data || data.length === 0) return [];

  const map = new Map<string, TopScorerRow[]>();
  for (const r of data) {
    const list = map.get(r.league) ?? [];
    list.push({
      league: r.league,
      rank: r.rank,
      playerName: r.player_name,
      teamName: r.team_name,
      teamShort: r.team_short,
      teamLogoUrl: logos.resolve(r.team_name, r.team_short),
      goals: r.goals,
      assists: r.assists,
      penalties: r.penalties,
      playedMatches: r.played_matches,
    });
    map.set(r.league, list);
  }

  return Array.from(map.entries()).map(([league, rows]) => ({
    league,
    rows,
  }));
}
