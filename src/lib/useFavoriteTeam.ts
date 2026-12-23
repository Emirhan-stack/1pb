"use client";

import { useSyncExternalStore } from "react";
import { getTeamBySlug, type TeamProfile } from "@/data/teams";

const STORAGE_KEY = "1pb-favorite-team";
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setFavoriteTeamSlug(slug: string | null) {
  try {
    if (slug) {
      window.localStorage.setItem(STORAGE_KEY, slug);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((listener) => listener());
}

export function useFavoriteTeam(): {
  slug: string | null;
  team: TeamProfile | undefined;
  setFavorite: (slug: string | null) => void;
} {
  const slug = useSyncExternalStore(subscribe, getSnapshot, () => null);
  return {
    slug,
    team: slug ? getTeamBySlug(slug) : undefined,
    setFavorite: setFavoriteTeamSlug,
  };
}
