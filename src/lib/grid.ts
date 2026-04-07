import type { CrosswordWord } from "./types";

export interface GridCell {
  letter: string;
  wordIndices: number[];
  number?: number;
  isBlack: boolean;
}

export interface GridData {
  cells: (GridCell | null)[][];
  rows: number;
  cols: number;
  numberedWords: { word: CrosswordWord; number: number }[];
}

export function buildGrid(words: CrosswordWord[]): GridData {
  // Find bounds
  let maxRow = 0;
  let maxCol = 0;
  for (const w of words) {
    if (w.direction === "across") {
      maxRow = Math.max(maxRow, w.row);
      maxCol = Math.max(maxCol, w.col + w.word.length - 1);
    } else {
      maxRow = Math.max(maxRow, w.row + w.word.length - 1);
      maxCol = Math.max(maxCol, w.col);
    }
  }

  const rows = maxRow + 1;
  const cols = maxCol + 1;

  // Create empty grid
  const cells: (GridCell | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null)
  );

  // Place words
  for (let wi = 0; wi < words.length; wi++) {
    const w = words[wi];
    for (let i = 0; i < w.word.length; i++) {
      const r = w.direction === "across" ? w.row : w.row + i;
      const c = w.direction === "across" ? w.col + i : w.col;

      if (r < rows && c < cols) {
        if (!cells[r][c]) {
          cells[r][c] = { letter: w.word[i], wordIndices: [wi], isBlack: false };
        } else {
          cells[r][c]!.letter = w.word[i];
          if (!cells[r][c]!.wordIndices.includes(wi)) {
            cells[r][c]!.wordIndices.push(wi);
          }
        }
      }
    }
  }

  // Assign numbers: a cell gets a number if it's the start of any word
  const startCells = new Map<string, number>();
  let num = 1;

  // Sort words by position (top-to-bottom, left-to-right) to assign numbers
  const sortedWordIndices = words
    .map((_, i) => i)
    .sort((a, b) => {
      const wa = words[a];
      const wb = words[b];
      if (wa.row !== wb.row) return wa.row - wb.row;
      if (wa.col !== wb.col) return wa.col - wb.col;
      // across before down at same position
      return wa.direction === "across" ? -1 : 1;
    });

  const numberedWords: { word: CrosswordWord; number: number }[] = [];

  for (const wi of sortedWordIndices) {
    const w = words[wi];
    const key = `${w.row},${w.col}`;
    if (!startCells.has(key)) {
      startCells.set(key, num);
      num++;
    }
    const cellNum = startCells.get(key)!;
    if (cells[w.row]?.[w.col]) {
      cells[w.row][w.col]!.number = cellNum;
    }
    numberedWords.push({ word: w, number: cellNum });
  }

  // Sort numbered words: across first, then down, each sorted by number
  numberedWords.sort((a, b) => {
    if (a.word.direction !== b.word.direction) {
      return a.word.direction === "across" ? -1 : 1;
    }
    return a.number - b.number;
  });

  return { cells, rows, cols, numberedWords };
}
