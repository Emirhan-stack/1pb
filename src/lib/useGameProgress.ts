"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "1pb-game-progress-v1";

export interface GameProgress {
  xp: number;
  streak: number;
  bestStreak: number;
  lastPlayedDate: string | null;
  gamesPlayed: number;
  solvedCareerIds: string[];
  bestQuizScore: number;
}

const DEFAULT_PROGRESS: GameProgress = {
  xp: 0,
  streak: 0,
  bestStreak: 0,
  lastPlayedDate: null,
  gamesPlayed: 0,
  solvedCareerIds: [],
  bestQuizScore: 0,
};

let cachedRaw: string | null = null;
let cachedParsed: GameProgress = DEFAULT_PROGRESS;
const listeners = new Set<() => void>();

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): GameProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = DEFAULT_PROGRESS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    cachedParsed = {
      ...DEFAULT_PROGRESS,
      ...parsed,
      solvedCareerIds: Array.isArray(parsed.solvedCareerIds)
        ? parsed.solvedCareerIds
        : [],
    };
    return cachedParsed;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function saveProgress(next: GameProgress) {
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedParsed = next;
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((listener) => listener());
}

export function recordGameResult({
  xpEarned,
  solvedCareerId,
  quizScore,
}: {
  xpEarned: number;
  solvedCareerId?: string;
  quizScore?: number;
}) {
  const current = getSnapshot();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  let nextStreak = current.streak;
  if (current.lastPlayedDate === today) {
    nextStreak = Math.max(1, current.streak);
  } else if (current.lastPlayedDate === yesterday) {
    nextStreak = current.streak + 1;
  } else {
    nextStreak = 1;
  }

  const solvedCareerIds =
    solvedCareerId && !current.solvedCareerIds.includes(solvedCareerId)
      ? [...current.solvedCareerIds, solvedCareerId]
      : current.solvedCareerIds;

  saveProgress({
    xp: current.xp + Math.max(0, xpEarned),
    streak: nextStreak,
    bestStreak: Math.max(current.bestStreak, nextStreak),
    lastPlayedDate: today,
    gamesPlayed: current.gamesPlayed + 1,
    solvedCareerIds,
    bestQuizScore:
      typeof quizScore === "number"
        ? Math.max(current.bestQuizScore, quizScore)
        : current.bestQuizScore,
  });
}

export function resetGameProgress() {
  saveProgress(DEFAULT_PROGRESS);
}

export function useGameProgress(): GameProgress {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_PROGRESS);
}
