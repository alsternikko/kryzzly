import Anthropic from "@anthropic-ai/sdk";
import type { VercelRequest, VercelResponse } from "@vercel/node";

type Difficulty = "easy" | "medium" | "hard";

interface CrosswordWord {
  word: string;
  clue: string;
  row: number;
  col: number;
  direction: "across" | "down";
}

interface CrosswordData {
  title: string;
  words: CrosswordWord[];
}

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

export const config = {
  maxDuration: 60,
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { category, difficulty } = req.body;

  if (typeof category !== "string" || category.length === 0 || category.length > 100) {
    return res.status(400).json({ error: "Invalid category" });
  }
  if (!["easy", "medium", "hard"].includes(difficulty)) {
    return res.status(400).json({ error: "Invalid difficulty" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured" });
  }

  try {
    const client = new Anthropic({ apiKey });
    const difficultyPrompt = getDifficultyPrompt(difficulty as Difficulty);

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
      return res.status(500).json({ error: "No text response from API" });
    }

    let jsonText = textBlock.text.trim();
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    const data: CrosswordData = JSON.parse(jsonText);

    if (!data.title || !Array.isArray(data.words) || data.words.length === 0) {
      return res.status(500).json({ error: "Invalid crossword data from API" });
    }

    data.words = data.words.map((w) => ({
      ...w,
      word: w.word.toUpperCase().replace(/[^A-ZÅÄÖ]/g, ""),
    }));

    return res.status(200).json(data);
  } catch (err: unknown) {
    console.error("Crossword generation failed:", err);

    let userMessage = "Något gick fel vid genereringen. Försök igen.";

    if (err && typeof err === "object" && "status" in err) {
      const apiErr = err as { status: number; message?: string; error?: { message?: string } };
      const msg = (apiErr.error?.message || apiErr.message || "").toLowerCase();

      if (msg.includes("credit balance")) {
        userMessage = "API-kontot har inte tillräckligt med kredit. Kontrollera Plans & Billing på console.anthropic.com.";
      } else if (apiErr.status === 401 || msg.includes("authentication") || msg.includes("api key")) {
        userMessage = "Ogiltig API-nyckel. Kontrollera ANTHROPIC_API_KEY i Vercel.";
      } else if (apiErr.status === 429 || msg.includes("rate")) {
        userMessage = "För många förfrågningar. Vänta en stund och försök igen.";
      } else if (apiErr.status === 529 || msg.includes("overloaded")) {
        userMessage = "API:t är överbelastat just nu. Försök igen om en stund.";
      }
    }

    return res.status(500).json({ error: userMessage });
  }
}
