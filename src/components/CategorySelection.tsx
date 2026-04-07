import { useState } from "react";
import { CATEGORIES, type Category } from "../lib/types";

interface Props {
  onSelect: (category: string) => void;
}

const tileColors = [
  "bg-lego-red",
  "bg-lego-blue",
  "bg-lego-green",
  "bg-lego-orange",
  "bg-lego-red",
  "bg-lego-blue",
  "bg-lego-green",
  "bg-lego-orange",
  "bg-lego-blue",
  "bg-lego-red",
  "bg-lego-green",
  "bg-lego-orange",
];

export function CategorySelection({ onSelect }: Props) {
  const [customTopic, setCustomTopic] = useState("");

  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-2xl md:text-3xl font-black text-lego-black text-center mb-2">
        Valj ett amne
      </h2>
      <p className="text-lego-black/50 text-center mb-8 font-bold">
        Vad vill du att korsordet ska handla om?
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4 mb-8">
        {CATEGORIES.map((cat: Category, i: number) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.label)}
            className={`group flex flex-col items-center justify-center gap-2 p-4 md:p-6
                       ${tileColors[i]} rounded-lego shadow-lego
                       hover:shadow-lego-pressed hover:translate-y-[2px]
                       active:shadow-none active:translate-y-[4px]
                       transition-all duration-100 cursor-pointer`}
          >
            <span className="text-3xl md:text-4xl drop-shadow-sm">
              {cat.emoji}
            </span>
            <span className="text-sm md:text-base font-extrabold text-white drop-shadow-sm">
              {cat.label}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
        <input
          type="text"
          value={customTopic}
          onChange={(e) => setCustomTopic(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && customTopic.trim()) {
              onSelect(customTopic.trim());
            }
          }}
          placeholder="Eget amne..."
          className="w-full sm:w-80 px-5 py-3 rounded-lego border-3 border-lego-black/10
                     bg-white text-lego-black placeholder-lego-black/30
                     focus:outline-none focus:border-lego-blue focus:ring-2 focus:ring-lego-blue/20
                     text-base font-bold shadow-lego-card transition-all"
        />
        <button
          onClick={() => customTopic.trim() && onSelect(customTopic.trim())}
          disabled={!customTopic.trim()}
          className="px-6 py-3 rounded-lego bg-lego-yellow text-lego-black font-extrabold
                     shadow-lego hover:shadow-lego-pressed hover:translate-y-[2px]
                     active:shadow-none active:translate-y-[4px]
                     disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-lego
                     transition-all duration-100"
        >
          Valj
        </button>
      </div>
    </div>
  );
}
