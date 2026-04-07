import { useState, useRef, useEffect, useCallback } from "react";
import type { CrosswordData } from "../lib/types";
import { buildGrid, type GridData } from "../lib/grid";

interface Props {
  data: CrosswordData;
  onNewGame: () => void;
  onNewPuzzle: () => void;
  onGenerateAI: () => void;
}

export function CrosswordGame({ data, onNewGame, onNewPuzzle, onGenerateAI }: Props) {
  const gridData = useRef<GridData>(buildGrid(data.words));
  const { cells, rows, cols, numberedWords } = gridData.current;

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
        setSelectedDirection((d) => (d === "across" ? "down" : "across"));
        return prev;
      }
      return { row, col };
    });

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
      if (inWord && w.direction === selectedDirection) {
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
    // Fallback: reveal any word containing the selected cell
    for (const w of data.words) {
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
          <h2 className="text-2xl md:text-3xl font-black text-lego-black">
            {data.title}
          </h2>
          <p className="text-sm text-lego-black/50 font-bold">{data.words.length} ord</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setShowErrors((v) => !v)}
            className={`px-4 py-2 rounded-lego text-sm font-extrabold transition-all duration-100 shadow-lego
                       hover:shadow-lego-pressed hover:translate-y-[2px] active:shadow-none active:translate-y-[4px]
                       ${showErrors ? "bg-lego-red text-white" : "bg-white text-lego-black border-2 border-lego-black/10"}`}
          >
            {showErrors ? "Dolj fel" : "Visa fel"}
          </button>
          <button
            onClick={handleRevealWord}
            disabled={!selectedCell}
            className="px-4 py-2 rounded-lego text-sm font-extrabold bg-white text-lego-black
                       border-2 border-lego-black/10 shadow-lego
                       hover:shadow-lego-pressed hover:translate-y-[2px] active:shadow-none active:translate-y-[4px]
                       disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0
                       transition-all duration-100"
          >
            Visa ord
          </button>
          <button
            onClick={onNewPuzzle}
            className="px-4 py-2 rounded-lego text-sm font-extrabold bg-lego-yellow text-lego-black
                       shadow-lego hover:shadow-lego-pressed hover:translate-y-[2px]
                       active:shadow-none active:translate-y-[4px] transition-all duration-100"
          >
            Nytt korsord
          </button>
          <button
            onClick={onGenerateAI}
            className="px-4 py-2 rounded-lego text-sm font-extrabold bg-lego-blue text-white
                       shadow-lego hover:shadow-lego-pressed hover:translate-y-[2px]
                       active:shadow-none active:translate-y-[4px] transition-all duration-100"
          >
            Generera med AI
          </button>
          <button
            onClick={onNewGame}
            className="px-4 py-2 rounded-lego text-sm font-extrabold bg-white text-lego-black
                       border-2 border-lego-black/10 shadow-lego
                       hover:shadow-lego-pressed hover:translate-y-[2px]
                       active:shadow-none active:translate-y-[4px] transition-all duration-100"
          >
            Byt amne
          </button>
        </div>
      </div>

      {/* Solved banner */}
      {solved && (
        <div className="mb-6 p-5 rounded-lego bg-lego-green text-white text-center shadow-lego-lg">
          <span className="text-3xl">🎉</span>
          <p className="text-lg font-black mt-1">Grattis! Du loste korsordet!</p>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Grid */}
        <div className="overflow-x-auto pb-4">
          <div
            className="inline-grid gap-0 rounded-lg overflow-hidden shadow-lego-lg border-2 border-lego-black/20"
            style={{
              gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
              gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
              background: '#1B1B1B',
            }}
          >
            {Array.from({ length: rows }).map((_, r) =>
              Array.from({ length: cols }).map((_, c) => {
                const cell = cells[r]?.[c];
                if (!cell) {
                  return (
                    <div
                      key={getCellKey(r, c)}
                      style={{ width: cellSize, height: cellSize, background: '#1B1B1B' }}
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

                let bgColor = "#FFFFFF";
                if (isSelected) bgColor = "#FFED00";
                else if (highlighted) bgColor = "#FFF8CC";
                if (isError) bgColor = "#FFD4D4";
                if (isRevealed) bgColor = "#D4EAFF";
                if (isCorrectAndSolved) bgColor = "#D4F5DD";

                return (
                  <div
                    key={key}
                    className="relative cursor-pointer transition-colors"
                    style={{
                      width: cellSize,
                      height: cellSize,
                      background: bgColor,
                      border: '1px solid #D0CFC0',
                    }}
                    onClick={() => handleCellClick(r, c)}
                  >
                    {cell.number && (
                      <span
                        className="absolute top-0 left-0.5 font-black leading-none select-none pointer-events-none text-lego-black/60"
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
                      className="absolute inset-0 w-full h-full text-center font-black bg-transparent
                                 outline-none caret-transparent select-none"
                      style={{
                        fontSize: cellSize > 36 ? 20 : 16,
                        paddingTop: cell.number ? 4 : 0,
                        color: isError ? '#E3000B' : isRevealed ? '#0055BF' : '#1B1B1B',
                      }}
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
            <div className="bg-white rounded-lego p-4 shadow-lego-card">
              <h3 className="text-base font-black text-lego-black mb-3 flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-lego-blue text-white text-xs font-black flex items-center justify-center shadow-lego-pressed">→</span>
                Vagratt
              </h3>
              <ul className="space-y-1">
                {acrossClues.map(({ word, number }) => {
                  const wordComplete = Array.from(word.word).every((letter, i) => {
                    const key = getCellKey(word.row, word.col + i);
                    return userInput[key] === letter;
                  });
                  return (
                    <li
                      key={`across-${number}`}
                      className={`text-sm cursor-pointer hover:bg-lego-yellow/20 p-2 rounded-lg transition-colors font-bold
                                 ${wordComplete ? "line-through text-lego-black/30" : "text-lego-black/80"}`}
                      onClick={() => {
                        setSelectedCell({ row: word.row, col: word.col });
                        setSelectedDirection("across");
                        const key = getCellKey(word.row, word.col);
                        setTimeout(() => inputRefs.current[key]?.focus(), 0);
                      }}
                    >
                      <span className="font-black text-lego-blue mr-2">{number}.</span>
                      {word.clue}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="bg-white rounded-lego p-4 shadow-lego-card">
              <h3 className="text-base font-black text-lego-black mb-3 flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-lego-red text-white text-xs font-black flex items-center justify-center shadow-lego-pressed">↓</span>
                Lodratt
              </h3>
              <ul className="space-y-1">
                {downClues.map(({ word, number }) => {
                  const wordComplete = Array.from(word.word).every((letter, i) => {
                    const key = getCellKey(word.row + i, word.col);
                    return userInput[key] === letter;
                  });
                  return (
                    <li
                      key={`down-${number}`}
                      className={`text-sm cursor-pointer hover:bg-lego-yellow/20 p-2 rounded-lg transition-colors font-bold
                                 ${wordComplete ? "line-through text-lego-black/30" : "text-lego-black/80"}`}
                      onClick={() => {
                        setSelectedCell({ row: word.row, col: word.col });
                        setSelectedDirection("down");
                        const key = getCellKey(word.row, word.col);
                        setTimeout(() => inputRefs.current[key]?.focus(), 0);
                      }}
                    >
                      <span className="font-black text-lego-red mr-2">{number}.</span>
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
