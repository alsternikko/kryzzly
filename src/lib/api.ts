import Anthropic from "@anthropic-ai/sdk";
import type { CrosswordData, Difficulty } from "./types";

const getClient = () => {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("VITE_ANTHROPIC_API_KEY is not set. Add it to your .env file.");
  }
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
};

function getDifficultyPrompt(difficulty: Difficulty): string {
  switch (difficulty) {
    case "easy":
      return "6 till 8 enkla, korta ord (3–6 bokstäver). Ledtrådarna ska vara enkla och tydliga, lämpliga för barn 6–10 år.";
    case "medium":
      return "10 till 13 ord med blandad svårighetsgrad (4–8 bokstäver). Ledtrådarna kan vara lite klurigare, lämpliga för barn 10–13 år.";
    case "hard":
      return "15 till 18 utmanande ord (5–10 bokstäver). Ledtrådarna ska vara knepiga och kräva eftertanke, lämpliga för ungdomar 13–16 år.";
  }
}

export async function generateCrossword(
  category: string,
  difficulty: Difficulty
): Promise<CrosswordData> {
  const client = getClient();
  const difficultyPrompt = getDifficultyPrompt(difficulty);

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: `Du är en korsordskonstruktör för barn och ungdomar. Skapa ett korsord med tema "${category}".

Krav:
- ${difficultyPrompt}
- Alla ord ska vara på SVENSKA och skrivna med VERSALER (stora bokstäver)
- Orden ska vara relaterade till temat "${category}"
- Alla ord ska passa ihop i ett korsordspussel — orden MÅSTE korsa varandra där de delar bokstäver
- Varje ord behöver rad (row), kolumn (col) och riktning (across eller down)
- Koordinaterna ska vara 0-indexerade
- Se till att korsordets grid inte blir större än 20x20
- Minst hälften av orden ska korsa minst ett annat ord

Svara ENBART med ett JSON-objekt (ingen markdown, inga kodblock), med denna struktur:
{
  "title": "Titel på korsordet",
  "words": [
    {
      "word": "ORDET",
      "clue": "Ledtråd för ordet",
      "row": 0,
      "col": 0,
      "direction": "across"
    }
  ]
}`,
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from API");
  }

  let jsonText = textBlock.text.trim();
  // Strip markdown fences if present
  if (jsonText.startsWith("```")) {
    jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }

  const data: CrosswordData = JSON.parse(jsonText);

  // Validate
  if (!data.title || !Array.isArray(data.words) || data.words.length === 0) {
    throw new Error("Invalid crossword data from API");
  }

  // Normalize words
  data.words = data.words.map((w) => ({
    ...w,
    word: w.word.toUpperCase().replace(/[^A-ZÅÄÖ]/g, ""),
  }));

  return data;
}
