import React, { useEffect, useState } from 'react';
import Tile from './Tile';
import Confetti from './Confetti';
import { soundManager } from '../utils/soundEffects';
import { checkWinner, isBoardFull, computeAiMove } from '../utils/minimax';
import type { BoardState, Difficulty } from '../utils/minimax';

interface GameBoardProps {
  mode: 'pvp' | 'ai';
  difficulty: Difficulty;
  playerXName: string;
  playerOName: string;
  startingSymbol: 'X' | 'O';
  onGameEnd: (winnerSymbol: string | null) => void;
  onExit: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  mode,
  difficulty,
  playerXName,
  playerOName,
  startingSymbol,
  onGameEnd,
  onExit,
}) => {
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState<boolean>(startingSymbol === 'X');
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [winningCombo, setWinningCombo] = useState<number[] | null>(null);
  const [gameResult, setGameResult] = useState<{ winner: string | null; isDraw: boolean } | null>(null);
  const [showStrikeLine, setShowStrikeLine] = useState<boolean>(false);

  const activeSymbol = isXNext ? 'X' : 'O';
  const activePlayerName = isXNext ? playerXName : playerOName;

  const isAiTurn = mode === 'ai' && ((isXNext && playerXName === 'AI Agent') || (!isXNext && playerOName === 'AI Agent'));

  // Handle player grid tile click
  const handleTileClick = (index: number) => {
    if (board[index] || gameResult || isAiThinking || isAiTurn) return;
    makeMove(index);
  };

  const makeMove = (index: number) => {
    // Play marker sound
    if (isXNext) {
      soundManager.playPlaceX();
    } else {
      soundManager.playPlaceO();
    }

    const newBoard = [...board];
    newBoard[index] = activeSymbol;
    setBoard(newBoard);

    // Check game condition
    const winResult = checkWinner(newBoard);
    if (winResult) {
      setWinningCombo(winResult.combination);
      
      // Delay strike line draw slightly for premium impact
      setTimeout(() => {
        setShowStrikeLine(true);
      }, 50);

      // Finalize victory state after brief delay
      setTimeout(() => {
        setGameResult({ winner: winResult.winner, isDraw: false });
        onGameEnd(winResult.winner);
        
        // Play victory/loss sound
        if (mode === 'ai') {
          const isPlayerWinner = (winResult.winner === 'X' && playerXName !== 'AI Agent') || 
                                 (winResult.winner === 'O' && playerOName !== 'AI Agent');
          if (isPlayerWinner) {
            soundManager.playWin();
          } else {
            soundManager.playLose();
          }
        } else {
          soundManager.playWin();
        }
      }, 700);
      return;
    }

    if (isBoardFull(newBoard)) {
      setTimeout(() => {
        setGameResult({ winner: null, isDraw: true });
        onGameEnd(null);
        soundManager.playDraw();
      }, 500);
      return;
    }

    // Toggle turn
    setIsXNext(!isXNext);
  };

  // AI execution routine
  useEffect(() => {
    if (!isAiTurn || gameResult || isAiThinking) return;

    setIsAiThinking(true);
    
    // Cyberpunk ticking sound logic during "AI processing" delay
    let tickCount = 0;
    const tickInterval = setInterval(() => {
      soundManager.playTick();
      tickCount++;
      if (tickCount >= 3) clearInterval(tickInterval);
    }, 200);

    const timer = setTimeout(() => {
      clearInterval(tickInterval);
      
      const aiSymbol = isXNext ? 'X' : 'O';
      const humanSymbol = aiSymbol === 'X' ? 'O' : 'X';
      const bestMove = computeAiMove(board, aiSymbol, humanSymbol, difficulty);

      if (bestMove !== -1) {
        makeMove(bestMove);
      }
      setIsAiThinking(false);
    }, 800); // Elegant thinking lag

    return () => {
      clearTimeout(timer);
      clearInterval(tickInterval);
    };
  }, [isXNext, board, isAiTurn, gameResult, difficulty]);

  // Restart match with active configurations
  const handlePlayAgain = () => {
    soundManager.playClick();
    setBoard(Array(9).fill(null));
    setIsXNext(startingSymbol === 'X');
    setWinningCombo(null);
    setGameResult(null);
    setShowStrikeLine(false);
  };

  // Dynamic strike line dimensions mapping
  const getStrikeStyle = (combo: number[]) => {
    const comboStr = [...combo].sort().join(',');
    switch (comboStr) {
      // Rows
      case '0,1,2':
        return { top: '16.66%', left: '5%', width: showStrikeLine ? '90%' : '0' };
      case '3,4,5':
        return { top: '50%', left: '5%', width: showStrikeLine ? '90%' : '0', transform: 'translateY(-50%)' };
      case '6,7,8':
        return { top: '83.33%', left: '5%', width: showStrikeLine ? '90%' : '0' };
      // Columns
      case '0,3,6':
        return { top: '5%', left: '16.66%', width: showStrikeLine ? '90%' : '0', transform: 'rotate(90deg)', transformOrigin: 'left center' };
      case '1,4,7':
        return { top: '5%', left: '50%', width: showStrikeLine ? '90%' : '0', transform: 'rotate(90deg)', transformOrigin: 'left center' };
      case '2,5,8':
        return { top: '5%', left: '83.33%', width: showStrikeLine ? '90%' : '0', transform: 'rotate(90deg)', transformOrigin: 'left center' };
      // Diagonals
      case '0,4,8':
        return { top: '8%', left: '8%', width: showStrikeLine ? '118%' : '0', transform: 'rotate(45deg)', transformOrigin: 'left center' };
      case '2,4,6':
        return { top: '8%', left: '92%', width: showStrikeLine ? '118%' : '0', transform: 'rotate(135deg)', transformOrigin: 'left center' };
      default:
        return {};
    }
  };

  return (
    <div className="game-container">
      {/* Turn Status Panel */}
      <div className="status-bar">
        <div className="status-turn">
          <span className={`status-indicator-dot ${isAiTurn ? 'dot-ai' : isXNext ? 'dot-x' : 'dot-o'}`} />
          <span style={{ color: 'var(--text-secondary)' }}>
            {isAiThinking ? 'AI Agent' : activePlayerName}
          </span>
          <span style={{ color: 'var(--text-primary)', fontWeight: '800' }}>
            {isAiThinking ? 'Thinking...' : `'s Turn (${activeSymbol})`}
          </span>
        </div>
        <div className="sound-badge" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          {mode === 'ai' && <span style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>{difficulty} AI</span>}
        </div>
      </div>

      {/* Responsive Grid Container */}
      <div className="glass-panel" style={{ padding: '16px', position: 'relative' }}>
        <div className="board-relative">
          {/* Confetti Explosion Layer */}
          {gameResult && gameResult.winner && <Confetti />}

          {/* Grid Layout */}
          <div className="board-grid">
            {board.map((cell, index) => (
              <Tile
                key={index}
                value={cell}
                onClick={() => handleTileClick(index)}
                isHighlighted={winningCombo ? winningCombo.includes(index) : false}
                hoverSymbol={!cell && !gameResult && !isAiThinking && !isAiTurn ? activeSymbol : null}
                disabled={isAiThinking || isAiTurn || !!gameResult}
              />
            ))}
          </div>

          {/* Dynamic Striking Highlight */}
          {winningCombo && (
            <div
              className={`strike-line ${showStrikeLine ? 'draw-strike' : ''}`}
              style={getStrikeStyle(winningCombo)}
            />
          )}
        </div>

        {/* Victory/Draw Game Over Modal Overlay */}
        {gameResult && (
          <div className="overlay">
            {gameResult.isDraw ? (
              <>
                <h3 className="overlay-title draw">IT'S A DRAW</h3>
                <p className="overlay-subtitle">A balanced match of minds!</p>
              </>
            ) : (
              <>
                <h3 className={`overlay-title ${gameResult.winner === 'X' ? 'win-x' : 'win-o'}`}>
                  {gameResult.winner === 'X' ? playerXName : playerOName} WINS!
                </h3>
                <p className="overlay-subtitle">
                  {mode === 'ai' && gameResult.winner === (startingSymbol === 'X' ? 'O' : 'X')
                    ? 'The computer outplayed you this time.'
                    : 'A spectacular victory!'}
                </p>
              </>
            )}

            <div className="overlay-actions">
              <button onClick={handlePlayAgain} className="btn btn-primary">
                PLAY AGAIN
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  onExit();
                }}
                className="btn btn-secondary"
              >
                LOBBY
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default GameBoard;
