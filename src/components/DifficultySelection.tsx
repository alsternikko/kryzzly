import { DIFFICULTIES, type Difficulty, type DifficultyConfig } from "../lib/types";

interface Props {
  category: string;
  onSelect: (difficulty: Difficulty) => void;
  onBack: () => void;
}

const difficultyStyles: Record<Difficulty, { bg: string; text: string }> = {
  easy: { bg: "bg-lego-green", text: "text-white" },
  medium: { bg: "bg-lego-orange", text: "text-white" },
  hard: { bg: "bg-lego-red", text: "text-white" },
};

const difficultyStars: Record<Difficulty, string> = {
  easy: "1",
  medium: "2",
  hard: "3",
};

export function DifficultySelection({ category, onSelect, onBack }: Props) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-lego-black/50 hover:text-lego-black font-bold transition-colors"
      >
        <span className="text-lg">←</span>
        <span>Tillbaka</span>
      </button>

      <h2 className="text-2xl md:text-3xl font-black text-lego-black text-center mb-2">
        Valj svarighetsgrad
      </h2>
      <p className="text-lego-black/50 text-center mb-8 font-bold">
        Amne: <span className="inline-block bg-lego-blue text-white px-3 py-0.5 rounded-full text-sm">{category}</span>
      </p>

      <div className="flex flex-col gap-4">
        {DIFFICULTIES.map((d: DifficultyConfig) => {
          const styles = difficultyStyles[d.id];
          const stars = Number(difficultyStars[d.id]);
          return (
            <button
              key={d.id}
              onClick={() => onSelect(d.id)}
              className={`flex items-center gap-4 p-5 md:p-6 rounded-lego
                         ${styles.bg} ${styles.text} shadow-lego
                         hover:shadow-lego-pressed hover:translate-y-[2px]
                         active:shadow-none active:translate-y-[4px]
                         transition-all duration-100 cursor-pointer text-left`}
            >
              <div className="flex gap-0.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span key={i} className={`text-2xl ${i < stars ? "opacity-100" : "opacity-30"}`}>
                    ⭐
                  </span>
                ))}
              </div>
              <div className="flex-1">
                <div className="text-lg md:text-xl font-black">
                  {d.label}
                </div>
                <div className="text-sm opacity-80 font-bold">{d.description}</div>
              </div>
              <span className="text-sm font-black whitespace-nowrap bg-white/20 px-3 py-1 rounded-full">
                {d.wordRange}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
