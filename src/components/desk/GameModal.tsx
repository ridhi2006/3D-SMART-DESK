import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RotateCcw, Trophy } from "lucide-react";
import { toast } from "sonner";

interface GameModalProps {
  open: boolean;
  onClose: () => void;
}

type Board = (number | null)[][];

const createSolvedBoard = (): Board => {
  return [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, null],
  ];
};

const shuffleBoard = (board: Board): Board => {
  const flat = board.flat();
  for (let i = flat.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [flat[i], flat[j]] = [flat[j], flat[i]];
  }
  const newBoard: Board = [];
  for (let i = 0; i < 3; i++) {
    newBoard.push(flat.slice(i * 3, i * 3 + 3));
  }
  return newBoard;
};

export const GameModal = ({ open, onClose }: GameModalProps) => {
  const [board, setBoard] = useState<Board>(createSolvedBoard());
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);

  useEffect(() => {
    if (open) {
      handleShuffle();
    }
  }, [open]);

  const handleShuffle = () => {
    setBoard(shuffleBoard(createSolvedBoard()));
    setMoves(0);
    setIsWon(false);
  };

  const findEmptyCell = (): [number, number] | null => {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (board[i][j] === null) return [i, j];
      }
    }
    return null;
  };

  const checkWin = (currentBoard: Board): boolean => {
    const solved = createSolvedBoard();
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (currentBoard[i][j] !== solved[i][j]) return false;
      }
    }
    return true;
  };

  const handleTileClick = (row: number, col: number) => {
    if (isWon) return;

    const emptyCell = findEmptyCell();
    if (!emptyCell) return;

    const [emptyRow, emptyCol] = emptyCell;
    const isAdjacent =
      (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
      (Math.abs(col - emptyCol) === 1 && row === emptyRow);

    if (isAdjacent) {
      const newBoard = board.map((r) => [...r]);
      [newBoard[row][col], newBoard[emptyRow][emptyCol]] = [
        newBoard[emptyRow][emptyCol],
        newBoard[row][col],
      ];
      setBoard(newBoard);
      setMoves(moves + 1);

      if (checkWin(newBoard)) {
        setIsWon(true);
        toast.success(`🎉 You won in ${moves + 1} moves!`);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="glass-strong max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-primary glow-text">
            Number Slide Puzzle
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Stats */}
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              Moves: <span className="text-primary font-bold">{moves}</span>
            </div>
            {isWon && (
              <div className="flex items-center gap-2 text-accent animate-pulse">
                <Trophy className="w-5 h-5" />
                <span className="font-bold">Victory!</span>
              </div>
            )}
          </div>

          {/* Game Board */}
          <div className="grid grid-cols-3 gap-2 p-4 glass rounded-lg">
            {board.map((row, i) =>
              row.map((cell, j) => (
                <button
                  key={`${i}-${j}`}
                  onClick={() => handleTileClick(i, j)}
                  disabled={cell === null || isWon}
                  className={`
                    aspect-square rounded-lg font-bold text-2xl transition-all duration-200
                    ${
                      cell === null
                        ? "bg-background/20 cursor-default"
                        : "bg-primary/20 hover:bg-primary/30 hover:scale-105 active:scale-95 cursor-pointer glass-strong"
                    }
                    ${isWon ? "animate-pulse" : ""}
                    disabled:cursor-not-allowed
                  `}
                >
                  {cell}
                </button>
              ))
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-2">
            <Button
              onClick={handleShuffle}
              variant="secondary"
              className="flex-1"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              New Game
            </Button>
          </div>

          <div className="text-xs text-muted-foreground text-center">
            Click adjacent numbers to slide them into the empty space
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
