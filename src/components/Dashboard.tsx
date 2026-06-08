import React, { useState } from 'react';
import { soundManager } from '../utils/soundEffects';
import type { Difficulty } from '../utils/minimax';

interface DashboardProps {
  onStartGame: (config: {
    mode: 'pvp' | 'ai';
    difficulty: Difficulty;
    playerXName: string;
    playerOName: string;
    startingSymbol: 'X' | 'O';
  }) => void;
  savedXName: string;
  savedOName: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onStartGame,
  savedXName,
  savedOName,
  soundEnabled,
  onToggleSound,
}) => {
  const [mode, setMode] = useState<'pvp' | 'ai'>('ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [playerXName, setPlayerXName] = useState(savedXName || '');
  const [playerOName, setPlayerOName] = useState(savedOName || '');
  const [startingSymbol, setStartingSymbol] = useState<'X' | 'O'>('X');

  const handleStart = () => {
    soundManager.playClick();
    
    let xName = playerXName.trim();
    let oName = playerOName.trim();

    if (mode === 'ai') {
      if (startingSymbol === 'X') {
        xName = xName || 'You';
        oName = 'AI Agent';
      } else {
        xName = 'AI Agent';
        oName = oName || 'You';
      }
    } else {
      xName = xName || 'Player X';
      oName = oName || 'Player O';
    }

    onStartGame({
      mode,
      difficulty,
      playerXName: xName,
      playerOName: oName,
      startingSymbol,
    });
  };

  const handleToggleSound = () => {
    onToggleSound();
    // Use setTimeout so the toggle changes before playing confirmation tick
    setTimeout(() => {
      soundManager.playClick();
    }, 50);
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      
      {/* Sound Settings Badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '-0.3px' }}>SETUP MATCH</h2>
        
        <button
          onClick={handleToggleSound}
          className="btn btn-icon-only"
          title={soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
          aria-label={soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
        >
          {soundEnabled ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ opacity: 0.6 }}>
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
        </button>
      </div>

      {/* Mode Selector */}
      <div className="form-group">
        <label className="form-label">GAME MODE</label>
        <div className="segmented-control">
          <button
            onClick={() => { soundManager.playClick(); setMode('ai'); }}
            className={`segmented-btn ${mode === 'ai' ? 'active' : ''}`}
          >
            vs Computer AI
          </button>
          <button
            onClick={() => { soundManager.playClick(); setMode('pvp'); }}
            className={`segmented-btn ${mode === 'pvp' ? 'active' : ''}`}
          >
            Pass & Play (Local)
          </button>
        </div>
      </div>

      {/* Mode-specific setups */}
      {mode === 'ai' ? (
        <>
          {/* Symbol Select (X or O) */}
          <div className="form-group">
            <label className="form-label">CHOOSE SYMBOL</label>
            <div className="symbol-selector">
              <div
                onClick={() => { soundManager.playClick(); setStartingSymbol('X'); }}
                className={`symbol-option ${startingSymbol === 'X' ? 'active-x' : ''}`}
              >
                <span className="symbol-icon">X</span>
                <span className="symbol-label">Play First</span>
              </div>
              <div
                onClick={() => { soundManager.playClick(); setStartingSymbol('O'); }}
                className={`symbol-option ${startingSymbol === 'O' ? 'active-o' : ''}`}
              >
                <span className="symbol-icon">O</span>
                <span className="symbol-label">Play Second</span>
              </div>
            </div>
          </div>

          {/* Difficulty Selector */}
          <div className="form-group">
            <label className="form-label">OPPONENT INTELLIGENCE</label>
            <div className="segmented-control">
              <button
                onClick={() => { soundManager.playClick(); setDifficulty('easy'); }}
                className={`segmented-btn ${difficulty === 'easy' ? 'active' : ''}`}
              >
                Easy
              </button>
              <button
                onClick={() => { soundManager.playClick(); setDifficulty('medium'); }}
                className={`segmented-btn ${difficulty === 'medium' ? 'active' : ''}`}
              >
                Medium
              </button>
              <button
                onClick={() => { soundManager.playClick(); setDifficulty('unbeatable'); }}
                className={`segmented-btn ${difficulty === 'unbeatable' ? 'active' : ''}`}
              >
                Unbeatable
              </button>
            </div>
          </div>

          {/* Name Setup */}
          <div className="form-group">
            <label className="form-label" htmlFor="your-name">YOUR NAME (OPTIONAL)</label>
            <input
              id="your-name"
              type="text"
              className="input-text"
              placeholder="Enter name..."
              value={startingSymbol === 'X' ? playerXName : playerOName}
              onChange={(e) => {
                if (startingSymbol === 'X') {
                  setPlayerXName(e.target.value);
                } else {
                  setPlayerOName(e.target.value);
                }
              }}
            />
          </div>
        </>
      ) : (
        <>
          {/* PvP Players Names */}
          <div className="form-group">
            <label className="form-label" htmlFor="player-x-name">PLAYER X NAME</label>
            <input
              id="player-x-name"
              type="text"
              className="input-text"
              placeholder="Player 1"
              value={playerXName}
              onChange={(e) => setPlayerXName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="player-o-name">PLAYER O NAME</label>
            <input
              id="player-o-name"
              type="text"
              className="input-text"
              placeholder="Player 2"
              value={playerOName}
              onChange={(e) => setPlayerOName(e.target.value)}
            />
          </div>
        </>
      )}

      {/* Start Button */}
      <button
        onClick={handleStart}
        className="btn btn-primary"
        style={{
          width: '100%',
          padding: '16px 20px',
          fontSize: '16px',
          letterSpacing: '0.5px',
          marginTop: '10px',
        }}
      >
        <span>LAUNCH MATCH</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      </button>

    </div>
  );
};
export default Dashboard;
