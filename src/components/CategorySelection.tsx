import { useState } from "react";
import { CATEGORIES, type Category } from "../lib/types";

interface Props {
  onSelect: (category: string) => void;
}

export function CategorySelection({ onSelect }: Props) {
  const [customTopic, setCustomTopic] = useState("");

  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center mb-2">
        Välj ett ämne
      </h2>
      <p className="text-gray-500 text-center mb-8">
        Vad vill du att korsordet ska handla om?
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4 mb-8">
        {CATEGORIES.map((cat: Category) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.label)}
            className="group flex flex-col items-center justify-center gap-2 p-4 md:p-6
                       bg-white/80 backdrop-blur-sm rounded-2xl border-2 border-white/60
                       shadow-sm hover:shadow-lg hover:border-purple-300 hover:bg-white
                       hover:scale-105 active:scale-95
                       transition-all duration-200 cursor-pointer"
          >
            <span className="text-3xl md:text-4xl group-hover:scale-110 transition-transform">
              {cat.emoji}
            </span>
            <span className="text-sm md:text-base font-semibold text-gray-700 group-hover:text-purple-700">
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
          placeholder="Eget ämne..."
          className="w-full sm:w-80 px-5 py-3 rounded-xl border-2 border-gray-200
                     bg-white/80 backdrop-blur-sm text-gray-800 placeholder-gray-400
                     focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-200
                     text-base transition-all"
        />
        <button
          onClick={() => customTopic.trim() && onSelect(customTopic.trim())}
          disabled={!customTopic.trim()}
          className="px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold
                     hover:bg-purple-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all shadow-md hover:shadow-lg"
        >
          Välj
        </button>
      </div>
    </div>
  );
}
