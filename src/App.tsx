import { useState } from "react";
import { CategorySelection } from "./components/CategorySelection";
import { DifficultySelection } from "./components/DifficultySelection";
import { LoadingScreen } from "./components/LoadingScreen";
import { CrosswordGame } from "./components/CrosswordGame";
import { generateCrossword } from "./lib/api";
import type { CrosswordData, Difficulty } from "./lib/types";

type AppStep = "category" | "difficulty" | "loading" | "playing";

function App() {
  const [step, setStep] = useState<AppStep>("category");
  const [category, setCategory] = useState("");
  const [crosswordData, setCrosswordData] = useState<CrosswordData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCategorySelect = (cat: string) => {
    setCategory(cat);
    setStep("difficulty");
  };

  const handleDifficultySelect = async (difficulty: Difficulty) => {
    setStep("loading");
    setError(null);
    try {
      const data = await generateCrossword(category, difficulty);
      setCrosswordData(data);
      setStep("playing");
    } catch (err) {
      console.error("Failed to generate crossword:", err);
      setError(err instanceof Error ? err.message : "Något gick fel. Försök igen.");
      setStep("difficulty");
    }
  };

  const handleNewGame = () => {
    setCrosswordData(null);
    setCategory("");
    setError(null);
    setStep("category");
  };

  const handleBack = () => {
    setError(null);
    setStep("category");
  };

  return (
    <div className="min-h-screen px-4 py-6 md:py-10">
      {/* Header */}
      <header className="text-center mb-8 md:mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent">
          Kryzzly
        </h1>
        <p className="text-gray-500 text-sm md:text-base mt-1">
          Korsord för barn och ungdomar
        </p>
      </header>

      {/* Error banner */}
      {error && (
        <div className="max-w-2xl mx-auto mb-6 p-4 rounded-2xl bg-red-50 border-2 border-red-200 text-center">
          <p className="text-red-700 text-sm">{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 text-xs text-red-500 underline hover:text-red-700"
          >
            Stäng
          </button>
        </div>
      )}

      {/* Steps */}
      {step === "category" && <CategorySelection onSelect={handleCategorySelect} />}
      {step === "difficulty" && (
        <DifficultySelection
          category={category}
          onSelect={handleDifficultySelect}
          onBack={handleBack}
        />
      )}
      {step === "loading" && <LoadingScreen category={category} />}
      {step === "playing" && crosswordData && (
        <CrosswordGame data={crosswordData} onNewGame={handleNewGame} />
      )}

      {/* Footer */}
      <footer className="text-center mt-12 pb-6 text-xs text-gray-400">
        Kryzzly — Drivs av AI
      </footer>
    </div>
  );
}

export default App;
