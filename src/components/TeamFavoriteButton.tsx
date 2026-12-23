"use client";

import { Star } from "lucide-react";
import { useFavoriteTeam } from "@/lib/useFavoriteTeam";

export function TeamFavoriteButton({ slug }: { slug: string }) {
  const { slug: activeSlug, setFavorite } = useFavoriteTeam();
  const isFavorite = activeSlug === slug;

  return (
    <button
      type="button"
      onClick={() => setFavorite(isFavorite ? null : slug)}
      className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all cursor-pointer ${
        isFavorite
          ? "bg-[#54F514] text-[#05080D] hover:bg-[#70ff38]"
          : "border border-white/30 bg-black/45 text-white backdrop-blur-sm hover:border-[#54F514] hover:text-[#54F514]"
      }`}
    >
      <Star className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
      <span>{isFavorite ? "Favori Takımın" : "Favori Yap"}</span>
    </button>
  );
}
