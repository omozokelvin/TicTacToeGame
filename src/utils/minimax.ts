// Tic-Tac-Toe Win Conditions and AI Algorithms

export type BoardState = (string | null)[];
export type Difficulty = 'easy' | 'medium' | 'unbeatable';

export const WINNING_COMBINATIONS = [
  [0, 1, 2], // Row 1
  [3, 4, 5], // Row 2
  [6, 7, 8], // Row 3
  [0, 3, 6], // Col 1
  [1, 4, 7], // Col 2
  [2, 5, 8], // Col 3
  [0, 4, 8], // Diag 1
  [2, 4, 6], // Diag 2
];

/**
 * Checks if a player has won the game
 */
export function checkWinner(board: BoardState): { winner: string; combination: number[] } | null {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a] as string, combination: combo };
    }
  }
  return null;
}

/**
 * Checks if the board is completely full (resulting in a draw if there's no winner)
 */
export function isBoardFull(board: BoardState): boolean {
  return board.every(cell => cell !== null);
}

/**
 * Evaluates the board static score for minimax
 */
function evaluateBoard(board: BoardState, aiPlayer: string): number {
  const result = checkWinner(board);
  if (result) {
    return result.winner === aiPlayer ? 10 : -10;
  }
  return 0;
}

/**
 * Standard Minimax algorithm with depth tracking
 */
function minimax(
  board: BoardState,
  depth: number,
  isMax: boolean,
  aiPlayer: string,
  humanPlayer: string
): number {
  const score = evaluateBoard(board, aiPlayer);

  // Base cases: win, loss, or draw
  if (score === 10) return score - depth;
  if (score === -10) return score + depth;
  if (isBoardFull(board)) return 0;

  const currentSymbol = isMax ? aiPlayer : humanPlayer;

  let bestValue = isMax ? -Infinity : Infinity;

  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      // Make move
      board[i] = currentSymbol;

      // Recurse
      const value = minimax(board, depth + 1, !isMax, aiPlayer, humanPlayer);
      
      // Undo move
      board[i] = null;

      // Update best score
      if (isMax) {
        bestValue = Math.max(bestValue, value);
      } else {
        bestValue = Math.min(bestValue, value);
      }
    }
  }

  return bestValue;
}

/**
 * Computes the absolute best move for the AI using Minimax
 */
function getBestMove(board: BoardState, aiPlayer: string, humanPlayer: string): number {
  let bestValue = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = aiPlayer;
      const moveValue = minimax(board, 0, false, aiPlayer, humanPlayer);
      board[i] = null;

      if (moveValue > bestValue) {
        bestMove = i;
        bestValue = moveValue;
      }
    }
  }

  // If no move is valid (shouldn't happen on non-full board), return first empty
  if (bestMove === -1) {
    bestMove = board.indexOf(null);
  }

  return bestMove;
}

/**
 * AI logic based on chosen difficulty settings
 */
export function computeAiMove(
  board: BoardState,
  aiPlayer: string,
  humanPlayer: string,
  difficulty: Difficulty
): number {
  const emptyIndices = board
    .map((val, idx) => (val === null ? idx : -1))
    .filter(idx => idx !== -1);

  if (emptyIndices.length === 0) return -1;

  // 1. Easy Mode: 85% Random Moves, 15% Intelligent Move
  if (difficulty === 'easy') {
    if (Math.random() > 0.15) {
      const randomIndex = Math.floor(Math.random() * emptyIndices.length);
      return emptyIndices[randomIndex];
    }
    return getBestMove(board, aiPlayer, humanPlayer);
  }

  // 2. Medium Mode: 50% Intelligent Blocks or Wins, 50% Random
  if (difficulty === 'medium') {
    // A simplified heuristic: check if AI can win in this turn, or if human can win (and block it)
    
    // Check for winning moves first
    for (const combo of WINNING_COMBINATIONS) {
      const [a, b, c] = combo;
      // If AI has 2 out of 3 and the third is empty, win!
      if (board[a] === aiPlayer && board[b] === aiPlayer && board[c] === null) return c;
      if (board[a] === aiPlayer && board[c] === aiPlayer && board[b] === null) return b;
      if (board[b] === aiPlayer && board[c] === aiPlayer && board[a] === null) return a;
    }

    // Check for blocking moves next
    for (const combo of WINNING_COMBINATIONS) {
      const [a, b, c] = combo;
      // If human has 2 out of 3 and the third is empty, block!
      if (board[a] === humanPlayer && board[b] === humanPlayer && board[c] === null) return c;
      if (board[a] === humanPlayer && board[c] === humanPlayer && board[b] === null) return b;
      if (board[b] === humanPlayer && board[c] === humanPlayer && board[a] === null) return a;
    }

    // Otherwise, 50% chance minimax, 50% chance random
    if (Math.random() > 0.5) {
      const randomIndex = Math.floor(Math.random() * emptyIndices.length);
      return emptyIndices[randomIndex];
    }
  }

  // 3. Unbeatable Mode: Full Minimax
  return getBestMove(board, aiPlayer, humanPlayer);
}
