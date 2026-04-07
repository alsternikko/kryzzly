export interface CrosswordWord {
  word: string;
  clue: string;
  row: number;
  col: number;
  direction: "across" | "down";
}

export interface CrosswordData {
  title: string;
  words: CrosswordWord[];
}

export interface Category {
  id: string;
  emoji: string;
  label: string;
}

export type Difficulty = "easy" | "medium" | "hard";

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  description: string;
  wordRange: string;
}

export const CATEGORIES: Category[] = [
  { id: "djur", emoji: "🐾", label: "Djur" },
  { id: "geografi", emoji: "🌍", label: "Geografi" },
  { id: "sport", emoji: "⚽", label: "Sport" },
  { id: "gaming", emoji: "🎮", label: "Gaming & Teknik" },
  { id: "mat", emoji: "🍕", label: "Mat & Dryck" },
  { id: "film", emoji: "🎬", label: "Film & Serier" },
  { id: "musik", emoji: "🎵", label: "Musik" },
  { id: "vetenskap", emoji: "🔬", label: "Vetenskap" },
  { id: "svenska", emoji: "📚", label: "Svenska ord" },
  { id: "historia", emoji: "🏰", label: "Historia & Mytologi" },
  { id: "natur", emoji: "🌿", label: "Natur & Miljö" },
  { id: "konst", emoji: "🎨", label: "Konst & Kreativitet" },
];

export const DIFFICULTIES: DifficultyConfig[] = [
  { id: "easy", label: "Lätt", description: "Enkla ord och korta ledtrådar", wordRange: "6–8 ord" },
  { id: "medium", label: "Medel", description: "Blandad svårighetsgrad", wordRange: "10–13 ord" },
  { id: "hard", label: "Svår", description: "Utmanande ord och knepiga ledtrådar", wordRange: "15–18 ord" },
];
