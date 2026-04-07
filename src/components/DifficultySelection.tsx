import { DIFFICULTIES, type Difficulty, type DifficultyConfig } from "../lib/types";

interface Props {
  category: string;
  onSelect: (difficulty: Difficulty) => void;
  onBack: () => void;
}

const difficultyColors: Record<Difficulty, { bg: string; border: string; hover: string; text: string }> = {
  easy: { bg: "bg-green-50", border: "border-green-300", hover: "hover:border-green-400 hover:bg-green-100", text: "text-green-700" },
  medium: { bg: "bg-yellow-50", border: "border-yellow-300", hover: "hover:border-yellow-400 hover:bg-yellow-100", text: "text-yellow-700" },
  hard: { bg: "bg-red-50", border: "border-red-300", hover: "hover:border-red-400 hover:bg-red-100", text: "text-red-700" },
};

const difficultyEmojis: Record<Difficulty, string> = {
  easy: "⭐",
  medium: "⭐⭐",
  hard: "⭐⭐⭐",
};

export function DifficultySelection({ category, onSelect, onBack }: Props) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-gray-500 hover:text-gray-700 transition-colors"
      >
        <span>←</span>
        <span>Tillbaka</span>
      </button>

      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center mb-2">
        Välj svårighetsgrad
      </h2>
      <p className="text-gray-500 text-center mb-8">
        Ämne: <span className="font-semibold text-purple-600">{category}</span>
      </p>

      <div className="flex flex-col gap-4">
        {DIFFICULTIES.map((d: DifficultyConfig) => {
          const colors = difficultyColors[d.id];
          return (
            <button
              key={d.id}
              onClick={() => onSelect(d.id)}
              className={`flex items-center gap-4 p-5 md:p-6 rounded-2xl border-2
                         ${colors.bg} ${colors.border} ${colors.hover}
                         shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98]
                         transition-all duration-200 cursor-pointer text-left`}
            >
              <span className="text-2xl md:text-3xl">{difficultyEmojis[d.id]}</span>
              <div className="flex-1">
                <div className={`text-lg md:text-xl font-bold ${colors.text}`}>
                  {d.label}
                </div>
                <div className="text-sm text-gray-500">{d.description}</div>
              </div>
              <span className={`text-sm font-semibold ${colors.text} whitespace-nowrap`}>
                {d.wordRange}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
