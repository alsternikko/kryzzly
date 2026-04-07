import { useState, useRef, useEffect, useCallback } from "react";
import type { CrosswordData } from "../lib/types";
import { buildGrid, type GridData } from "../lib/grid";

interface Props {
  data: CrosswordData;
  onNewGame: () => void;
}

export function CrosswordGame({ data, onNewGame }: Props) {
  const gridData = useRef<GridData>(buildGrid(data.words));
  const { cells, rows, cols, numberedWords } = gridData.current;

  // User input state: row,col -> letter
  const [userInput, setUserInput] = useState<Record<string, string>>({});
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [selectedDirection, setSelectedDirection] = useState<"across" | "down">("across");
  const [solved, setSolved] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [revealedCells, setRevealedCells] = useState<Set<string>>(new Set());
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const acrossClues = numberedWords.filter((w) => w.word.direction === "across");
  const downClues = numberedWords.filter((w) => w.word.direction === "down");

  const getCellKey = (r: number, c: number) => `${r},${c}`;

  const handleCellClick = useCallback((row: number, col: number) => {
    const cell = cells[row]?.[col];
    if (!cell) return;

    setSelectedCell((prev) => {
      if (prev && prev.row === row && prev.col === col) {
        // Toggle direction on re-click
        setSelectedDirection((d) => (d === "across" ? "down" : "across"));
        return prev;
      }
      return { row, col };
    });

    // Focus the input
    const key = getCellKey(row, col);
    setTimeout(() => inputRefs.current[key]?.focus(), 0);
  }, [cells]);

  const moveToNext = useCallback((row: number, col: number, dir: "across" | "down") => {
    const nextRow = dir === "down" ? row + 1 : row;
    const nextCol = dir === "across" ? col + 1 : col;
    if (nextRow < rows && nextCol < cols && cells[nextRow]?.[nextCol]) {
      setSelectedCell({ row: nextRow, col: nextCol });
      const key = getCellKey(nextRow, nextCol);
      setTimeout(() => inputRefs.current[key]?.focus(), 0);
    }
  }, [cells, rows, cols]);

  const moveToPrev = useCallback((row: number, col: number, dir: "across" | "down") => {
    const prevRow = dir === "down" ? row - 1 : row;
    const prevCol = dir === "across" ? col - 1 : col;
    if (prevRow >= 0 && prevCol >= 0 && cells[prevRow]?.[prevCol]) {
      setSelectedCell({ row: prevRow, col: prevCol });
      const key = getCellKey(prevRow, prevCol);
      setTimeout(() => inputRefs.current[key]?.focus(), 0);
    }
  }, [cells]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, row: number, col: number) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const key = getCellKey(row, col);
      if (userInput[key]) {
        setUserInput((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      } else {
        moveToPrev(row, col, selectedDirection);
      }
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      moveToNext(row, col, "across");
      setSelectedDirection("across");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveToPrev(row, col, "across");
      setSelectedDirection("across");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveToNext(row, col, "down");
      setSelectedDirection("down");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveToPrev(row, col, "down");
      setSelectedDirection("down");
    } else if (e.key === "Tab") {
      e.preventDefault();
      setSelectedDirection((d) => (d === "across" ? "down" : "across"));
    }
  }, [userInput, selectedDirection, moveToNext, moveToPrev]);

  const handleInput = useCallback((e: React.ChangeEvent<HTMLInputElement>, row: number, col: number) => {
    const val = e.target.value.toUpperCase().replace(/[^A-ZÅÄÖ]/g, "");
    if (!val) return;
    const letter = val.slice(-1);
    const key = getCellKey(row, col);
    setUserInput((prev) => ({ ...prev, [key]: letter }));
    moveToNext(row, col, selectedDirection);
  }, [selectedDirection, moveToNext]);

  // Check if solved
  useEffect(() => {
    let allCorrect = true;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = cells[r]?.[c];
        if (cell) {
          const key = getCellKey(r, c);
          if (userInput[key] !== cell.letter) {
            allCorrect = false;
            break;
          }
        }
      }
      if (!allCorrect) break;
    }
    setSolved(allCorrect);
  }, [userInput, cells, rows, cols]);

  const isHighlighted = (row: number, col: number): boolean => {
    if (!selectedCell) return false;
    if (selectedDirection === "across" && row === selectedCell.row) {
      // Check if same word
      for (const w of data.words) {
        if (
          w.direction === "across" &&
          w.row === row &&
          col >= w.col &&
          col < w.col + w.word.length &&
          selectedCell.col >= w.col &&
          selectedCell.col < w.col + w.word.length
        ) {
          return true;
        }
      }
    }
    if (selectedDirection === "down" && col === selectedCell.col) {
      for (const w of data.words) {
        if (
          w.direction === "down" &&
          w.col === col &&
          row >= w.row &&
          row < w.row + w.word.length &&
          selectedCell.row >= w.row &&
          selectedCell.row < w.row + w.word.length
        ) {
          return true;
        }
      }
    }
    return false;
  };

  const handleRevealWord = () => {
    if (!selectedCell) return;
    for (const w of data.words) {
      const inWord =
        w.direction === "across"
          ? selectedCell.row === w.row && selectedCell.col >= w.col && selectedCell.col < w.col + w.word.length
          : selectedCell.col === w.col && selectedCell.row >= w.row && selectedCell.row < w.row + w.word.length;
      if (
        (w.direction === selectedDirection && inWord) ||
        (!inWord && w.direction !== selectedDirection)
      ) {
        continue;
      }
      if (inWord) {
        const newInput = { ...userInput };
        const newRevealed = new Set(revealedCells);
        for (let i = 0; i < w.word.length; i++) {
          const r = w.direction === "across" ? w.row : w.row + i;
          const c = w.direction === "across" ? w.col + i : w.col;
          const key = getCellKey(r, c);
          newInput[key] = w.word[i];
          newRevealed.add(key);
        }
        setUserInput(newInput);
        setRevealedCells(newRevealed);
        return;
      }
    }
    // Fallback: reveal based on selected direction
    for (const w of data.words) {
      if (w.direction !== selectedDirection) continue;
      const inWord =
        w.direction === "across"
          ? selectedCell.row === w.row && selectedCell.col >= w.col && selectedCell.col < w.col + w.word.length
          : selectedCell.col === w.col && selectedCell.row >= w.row && selectedCell.row < w.row + w.word.length;
      if (inWord) {
        const newInput = { ...userInput };
        const newRevealed = new Set(revealedCells);
        for (let i = 0; i < w.word.length; i++) {
          const r = w.direction === "across" ? w.row : w.row + i;
          const c = w.direction === "across" ? w.col + i : w.col;
          const key = getCellKey(r, c);
          newInput[key] = w.word[i];
          newRevealed.add(key);
        }
        setUserInput(newInput);
        setRevealedCells(newRevealed);
        return;
      }
    }
  };

  const cellSize = cols > 15 ? 32 : cols > 12 ? 36 : 40;

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
            {data.title}
          </h2>
          <p className="text-sm text-gray-500">{data.words.length} ord</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowErrors((v) => !v)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all
                       ${showErrors ? "bg-red-100 text-red-700 border-2 border-red-300" : "bg-white/80 text-gray-600 border-2 border-gray-200 hover:border-gray-300"}`}
          >
            {showErrors ? "Dölj fel" : "Visa fel"}
          </button>
          <button
            onClick={handleRevealWord}
            disabled={!selectedCell}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-white/80 text-gray-600
                       border-2 border-gray-200 hover:border-purple-300 disabled:opacity-40
                       disabled:cursor-not-allowed transition-all"
          >
            Visa ord
          </button>
          <button
            onClick={onNewGame}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-purple-600 text-white
                       hover:bg-purple-700 transition-all shadow-md"
          >
            Nytt korsord
          </button>
        </div>
      </div>

      {/* Solved banner */}
      {solved && (
        <div className="mb-6 p-4 rounded-2xl bg-green-100 border-2 border-green-300 text-center">
          <span className="text-2xl">🎉</span>
          <p className="text-lg font-bold text-green-700 mt-1">Grattis! Du löste korsordet!</p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Grid */}
        <div className="overflow-x-auto pb-4">
          <div
            className="inline-grid gap-0 border border-gray-800 bg-gray-800"
            style={{
              gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
              gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
            }}
          >
            {Array.from({ length: rows }).map((_, r) =>
              Array.from({ length: cols }).map((_, c) => {
                const cell = cells[r]?.[c];
                if (!cell) {
                  return (
                    <div
                      key={getCellKey(r, c)}
                      className="bg-gray-800"
                      style={{ width: cellSize, height: cellSize }}
                    />
                  );
                }
                const key = getCellKey(r, c);
                const isSelected = selectedCell?.row === r && selectedCell?.col === c;
                const highlighted = isHighlighted(r, c);
                const userLetter = userInput[key] || "";
                const isError = showErrors && userLetter && userLetter !== cell.letter;
                const isRevealed = revealedCells.has(key);
                const isCorrectAndSolved = solved;

                let bgColor = "bg-white";
                if (isSelected) bgColor = "bg-purple-200";
                else if (highlighted) bgColor = "bg-purple-50";
                if (isError) bgColor = "bg-red-100";
                if (isRevealed) bgColor = "bg-blue-50";
                if (isCorrectAndSolved) bgColor = "bg-green-50";

                return (
                  <div
                    key={key}
                    className={`relative border border-gray-300 ${bgColor} cursor-pointer transition-colors`}
                    style={{ width: cellSize, height: cellSize }}
                    onClick={() => handleCellClick(r, c)}
                  >
                    {cell.number && (
                      <span
                        className="absolute top-0 left-0.5 text-gray-600 font-semibold leading-none select-none pointer-events-none"
                        style={{ fontSize: cellSize > 36 ? 10 : 8 }}
                      >
                        {cell.number}
                      </span>
                    )}
                    <input
                      ref={(el) => { inputRefs.current[key] = el; }}
                      type="text"
                      value={userLetter}
                      onChange={(e) => handleInput(e, r, c)}
                      onKeyDown={(e) => handleKeyDown(e, r, c)}
                      onFocus={() => {
                        setSelectedCell({ row: r, col: c });
                      }}
                      className={`absolute inset-0 w-full h-full text-center font-bold bg-transparent
                                 outline-none caret-transparent select-none
                                 ${isError ? "text-red-600" : isRevealed ? "text-blue-600" : "text-gray-800"}`}
                      style={{ fontSize: cellSize > 36 ? 20 : 16, paddingTop: cell.number ? 4 : 0 }}
                      maxLength={2}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      readOnly={solved}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Clues */}
        <div className="flex-1 min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center">→</span>
                Vågrätt
              </h3>
              <ul className="space-y-2">
                {acrossClues.map(({ word, number }) => {
                  const wordComplete = Array.from(word.word).every((letter, i) => {
                    const key = getCellKey(word.row, word.col + i);
                    return userInput[key] === letter;
                  });
                  return (
                    <li
                      key={`across-${number}`}
                      className={`text-sm cursor-pointer hover:bg-purple-50 p-2 rounded-lg transition-colors
                                 ${wordComplete ? "line-through text-gray-400" : "text-gray-700"}`}
                      onClick={() => {
                        setSelectedCell({ row: word.row, col: word.col });
                        setSelectedDirection("across");
                        const key = getCellKey(word.row, word.col);
                        setTimeout(() => inputRefs.current[key]?.focus(), 0);
                      }}
                    >
                      <span className="font-bold text-purple-600 mr-2">{number}.</span>
                      {word.clue}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
                <span className="w-6 h-6 rounded bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center">↓</span>
                Lodrätt
              </h3>
              <ul className="space-y-2">
                {downClues.map(({ word, number }) => {
                  const wordComplete = Array.from(word.word).every((letter, i) => {
                    const key = getCellKey(word.row + i, word.col);
                    return userInput[key] === letter;
                  });
                  return (
                    <li
                      key={`down-${number}`}
                      className={`text-sm cursor-pointer hover:bg-purple-50 p-2 rounded-lg transition-colors
                                 ${wordComplete ? "line-through text-gray-400" : "text-gray-700"}`}
                      onClick={() => {
                        setSelectedCell({ row: word.row, col: word.col });
                        setSelectedDirection("down");
                        const key = getCellKey(word.row, word.col);
                        setTimeout(() => inputRefs.current[key]?.focus(), 0);
                      }}
                    >
                      <span className="font-bold text-purple-600 mr-2">{number}.</span>
                      {word.clue}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
