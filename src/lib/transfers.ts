import { TRANSFERS } from "@/data/transfers";
import type { Sport, TransferItem } from "./types";
import { isSupabaseConfigured, supabaseSelect } from "./supabase";

interface SupabaseTransferRow {
  id: string;
  player: string;
  position: string;
  age: number | null;
  sport: Sport;
  from_club: string;
  to_club: string;
  fee: string | null;
  status: "soylenti" | "gorusme" | "resmi";
  reliability: number;
  note: string | null;
  updated_at: string;
}

function formatUpdatedTr(iso: string): string {
  const diffMs = Date.now() - Date.parse(iso);
  if (Number.isNaN(diffMs) || diffMs < 0) return "Az önce";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} sa önce`;
  const days = Math.floor(hours / 24);
  return `${days} gün önce`;
}

export async function getLiveTransfers(): Promise<TransferItem[]> {
  if (!isSupabaseConfigured()) return TRANSFERS;

  const { data, error } = await supabaseSelect<SupabaseTransferRow>(
    "transfers",
    "select=id,player,position,age,sport,from_club,to_club,fee,status,reliability,note,updated_at&order=updated_at.desc&limit=40"
  );

  if (error || !data || data.length === 0) return TRANSFERS;

  return data.map((row) => ({
    id: row.id,
    player: row.player,
    position: row.position || "Mevki",
    age: row.age ?? 24,
    sport: row.sport,
    fromClub: row.from_club,
    toClub: row.to_club,
    fee: row.fee || "Belirsiz",
    status: row.status,
    reliability: row.reliability ?? 50,
    updatedAt: formatUpdatedTr(row.updated_at),
    note: row.note || "1pasabakar Transfer Radarı kaydı.",
  }));
}
