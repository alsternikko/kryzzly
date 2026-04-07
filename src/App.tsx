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
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [crosswordData, setCrosswordData] = useState<CrosswordData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCategorySelect = (cat: string) => {
    setCategory(cat);
    setStep("difficulty");
  };

  const handleDifficultySelect = (diff: Difficulty) => {
    setDifficulty(diff);
    setError(null);
    // Try offline bank first (instant)
    try {
      const data = generateCrossword(category, diff, false);
      // generateCrossword returns a Promise but for offline it resolves sync-like
      // We need to handle it as async anyway
      Promise.resolve(data).then((result) => {
        setCrosswordData(result);
        setStep("playing");
      }).catch((err) => {
        console.error("Failed:", err);
        setError(err instanceof Error ? err.message : "Något gick fel.");
      });
    } catch (err) {
      console.error("Failed:", err);
      setError(err instanceof Error ? err.message : "Något gick fel.");
    }
  };

  const handleGenerateAI = async () => {
    setStep("loading");
    setError(null);
    try {
      const data = await generateCrossword(category, difficulty, true);
      setCrosswordData(data);
      setStep("playing");
    } catch (err) {
      console.error("AI generation failed:", err);
      setError(err instanceof Error ? err.message : "Något gick fel.");
      setStep("playing");
    }
  };

  const handleNewPuzzle = () => {
    setError(null);
    try {
      Promise.resolve(generateCrossword(category, difficulty, false)).then((result) => {
        setCrosswordData(result);
      }).catch(() => {
        // No more offline puzzles, go back to category
        handleNewGame();
      });
    } catch {
      handleNewGame();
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
        <div className="inline-block bg-lego-red px-8 py-3 rounded-lego shadow-lego-lg mb-3 transform -rotate-1">
          <h1 className="text-3xl md:text-5xl font-black text-lego-yellow tracking-tight"
              style={{ textShadow: '2px 2px 0 rgba(0,0,0,0.2)' }}>
            KRYZZLY
          </h1>
        </div>
        <p className="text-lego-black/60 text-sm md:text-base font-bold mt-2">
          Korsord for barn och ungdomar
        </p>
      </header>

      {/* Error banner */}
      {error && (
        <div className="max-w-2xl mx-auto mb-6 p-4 rounded-lego bg-lego-red/10 border-3 border-lego-red/30 text-center shadow-lego-card">
          <p className="text-lego-red text-sm font-bold">{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 text-xs text-lego-red/70 underline hover:text-lego-red font-bold"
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
        <CrosswordGame
          data={crosswordData}
          onNewGame={handleNewGame}
          onNewPuzzle={handleNewPuzzle}
          onGenerateAI={handleGenerateAI}
        />
      )}

      {/* Footer */}
      <footer className="text-center mt-12 pb-6 text-xs text-lego-black/30 font-bold">
        Kryzzly — Drivs av AI
      </footer>
    </div>
  );
}

export default App;
