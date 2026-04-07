import type { CrosswordData, Difficulty } from "./types";

export async function generateCrossword(
  category: string,
  difficulty: Difficulty
): Promise<CrosswordData> {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ category, difficulty }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Okänt fel" }));
    throw new Error(err.error || `API-fel: ${response.status}`);
  }

  return response.json();
}
