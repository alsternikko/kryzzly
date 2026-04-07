import type { CrosswordData, Difficulty } from "./types";
import { getRandomPuzzle } from "./puzzleBank";

export async function generateCrossword(
  category: string,
  difficulty: Difficulty,
  useAI: boolean = false
): Promise<CrosswordData> {
  // If AI requested, try API first
  if (useAI) {
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, difficulty }),
      });

      if (response.ok) {
        return response.json();
      }

      // API failed — fall through to offline bank
      const err = await response.json().catch(() => null);
      console.warn("AI generation failed, falling back to puzzle bank:", err?.error);
    } catch (e) {
      console.warn("AI generation failed, falling back to puzzle bank:", e);
    }
  }

  // Use offline puzzle bank
  const puzzle = getRandomPuzzle(category, difficulty);
  if (puzzle) {
    return puzzle;
  }

  throw new Error("Inget korsord hittades för denna kombination. Prova en annan kategori.");
}
