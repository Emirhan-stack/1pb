import { TEAMS, type TeamProfile } from "@/data/teams";
import type { Sport } from "./types";
import { isSupabaseConfigured, supabaseSelect } from "./supabase";

export interface SquadPlayer {
  name: string;
  position: string;
  nationality: string;
}

export interface LiveTeamProfile extends TeamProfile {
  logoUrl?: string;
  coach?: string;
  squad: SquadPlayer[];
}

interface SupabaseTeamRow {
  slug: string;
  name: string;
  short_name: string;
  sport: Sport;
  league: string;
  city: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  logo_url: string | null;
  stadium: string | null;
  coach: string | null;
  squad: SquadPlayer[] | null;
}

export async function getLiveTeams(): Promise<LiveTeamProfile[]> {
  const localDefaults: LiveTeamProfile[] = TEAMS.map((t) => ({
    ...t,
    squad: [],
  }));

  if (!isSupabaseConfigured()) return localDefaults;

  const { data, error } = await supabaseSelect<SupabaseTeamRow>(
    "teams",
    "select=slug,name,short_name,sport,league,city,primary_color,secondary_color,logo_url,stadium,coach,squad&order=league.asc,name.asc&limit=120"
  );

  if (error || !data || data.length === 0) return localDefaults;

  const localMap = new Map(TEAMS.map((t) => [t.slug, t]));

  return data.map((row) => {
    const local = localMap.get(row.slug);
    return {
      slug: row.slug,
      name: row.name,
      short: row.short_name,
      sport: row.sport,
      league: row.league,
      city: row.city || local?.city || row.league,
      stadium: row.stadium || local?.stadium || "—",
      primaryColor: row.primary_color || local?.primaryColor || "#54F514",
      secondaryColor: row.secondary_color || local?.secondaryColor || "#0A1D8F",
      tagline:
        local?.tagline ||
        `${row.league} ekibi ${row.name} — maçlar, kadro ve güncel gelişmeler.`,
      founded: local?.founded || "—",
      matchKeywords: local?.matchKeywords || [
        row.name.toLowerCase(),
        row.short_name.toLowerCase(),
      ],
      logoUrl: row.logo_url ?? undefined,
      coach: row.coach ?? undefined,
      squad: Array.isArray(row.squad) ? row.squad : [],
    };
  });
}

export async function getLiveTeamBySlug(
  slug: string
): Promise<LiveTeamProfile | undefined> {
  const teams = await getLiveTeams();
  return teams.find((t) => t.slug === slug);
}

interface TeamLogoRow {
  name: string;
  short_name: string;
  logo_url: string | null;
}

export interface TeamLogoLookup {
  resolve: (name?: string, shortName?: string) => string | undefined;
}

export async function getTeamLogoLookup(): Promise<TeamLogoLookup> {
  const byName = new Map<string, string>();
  const byShort = new Map<string, string>();

  if (isSupabaseConfigured()) {
    const { data } = await supabaseSelect<TeamLogoRow>(
      "teams",
      "select=name,short_name,logo_url&logo_url=not.is.null&limit=200"
    );
    for (const row of data ?? []) {
      if (!row.logo_url) continue;
      byName.set(row.name.trim().toLowerCase(), row.logo_url);
      if (row.short_name) {
        byShort.set(row.short_name.trim().toUpperCase(), row.logo_url);
      }
    }
  }

  return {
    resolve(name?: string, shortName?: string) {
      if (name) {
        const hit = byName.get(name.trim().toLowerCase());
        if (hit) return hit;
      }
      if (shortName) {
        const hit = byShort.get(shortName.trim().toUpperCase());
        if (hit) return hit;
      }
      return undefined;
    },
  };
}
