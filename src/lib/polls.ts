import { COMMUNITY_POLL } from "@/data/games";
import type { PollData, Sport } from "./types";
import { isSupabaseConfigured, supabaseSelect } from "./supabase";

interface SupabasePollRow {
  id: string;
  sport: Sport;
  question: string;
  options: { id: string; label: string }[];
  active: boolean;
}

/**
 * Supabase `polls` tablosundan aktif anketi döndürür.
 * Admin anketi gizlediyse (`active = false`) null döner ve ana sayfada görünmez.
 */
export async function getActivePoll(): Promise<PollData | null> {
  if (!isSupabaseConfigured()) return COMMUNITY_POLL;

  const { data, error } = await supabaseSelect<SupabasePollRow>(
    "polls",
    "select=id,sport,question,options,active&order=created_at.desc&limit=1"
  );

  if (error || !data || data.length === 0) return COMMUNITY_POLL;

  const row = data[0];
  if (!row.active) return null;

  const options = Array.isArray(row.options)
    ? row.options.map((opt, idx) => ({
        id: opt.id || `opt-${idx + 1}`,
        label: opt.label,
        votes: 0,
      }))
    : [];

  if (options.length === 0) return null;

  return {
    id: row.id,
    sport: row.sport,
    question: row.question,
    options,
  };
}
