import type { CrosswordData } from "./types";
import crosswordsData from "../data/crosswords.json";

interface StoredPuzzle extends CrosswordData {
  category: string;
  difficulty: string;
}

const puzzles: StoredPuzzle[] = crosswordsData as StoredPuzzle[];

const PLAYED_KEY = "kryzzly-played";

function getPlayed(): string[] {
  try {
    return JSON.parse(sessionStorage.getItem(PLAYED_KEY) || "[]");
  } catch {
    return [];
  }
}

function markPlayed(title: string) {
  const played = getPlayed();
  played.push(title);
  sessionStorage.setItem(PLAYED_KEY, JSON.stringify(played));
}

export function getRandomPuzzle(
  category: string,
  difficulty: string
): CrosswordData | null {
  // Match category loosely (the category tile label may not exactly match stored data)
  const candidates = puzzles.filter(
    (p) =>
      p.category.toLowerCase() === category.toLowerCase() &&
      p.difficulty === difficulty
  );

  if (candidates.length === 0) {
    // Fallback: try matching partial category name
    const fallback = puzzles.filter(
      (p) =>
        (p.category.toLowerCase().includes(category.toLowerCase()) ||
          category.toLowerCase().includes(p.category.toLowerCase())) &&
        p.difficulty === difficulty
    );
    if (fallback.length === 0) return null;
    return pickUnplayed(fallback);
  }

  return pickUnplayed(candidates);
}

function pickUnplayed(candidates: StoredPuzzle[]): CrosswordData {
  const played = getPlayed();
  const unplayed = candidates.filter((p) => !played.includes(p.title));
  const pool = unplayed.length > 0 ? unplayed : candidates;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  markPlayed(pick.title);
  return {
    title: pick.title,
    words: pick.words,
  };
}

export function hasOfflinePuzzles(category: string, difficulty: string): boolean {
  return puzzles.some(
    (p) =>
      (p.category.toLowerCase() === category.toLowerCase() ||
        p.category.toLowerCase().includes(category.toLowerCase()) ||
        category.toLowerCase().includes(p.category.toLowerCase())) &&
      p.difficulty === difficulty
  );
}
