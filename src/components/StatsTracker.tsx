import React, { useState } from 'react';
import { soundManager } from '../utils/soundEffects';

interface StatsTrackerProps {
  stats: {
    xWins: number;
    oWins: number;
    draws: number;
    currentStreak: number;
    maxStreak: number;
  };
  playerXName: string;
  playerOName: string;
  gameMode: 'pvp' | 'ai';
  onResetStats: () => void;
}

export const StatsTracker: React.FC<StatsTrackerProps> = ({
  stats,
  playerXName,
  playerOName,
  gameMode,
  onResetStats,
}) => {
  const [isConfirming, setIsConfirming] = useState(false);

  const handleResetClick = () => {
    soundManager.playClick();
    if (isConfirming) {
      onResetStats();
      setIsConfirming(false);
    } else {
      setIsConfirming(true);
      // Auto-cancel confirmation after 3 seconds
      setTimeout(() => setIsConfirming(false), 3000);
    }
  };

  const totalGames = stats.xWins + stats.oWins + stats.draws;
  const xPercentage = totalGames > 0 ? Math.round((stats.xWins / totalGames) * 100) : 0;
  const oPercentage = totalGames > 0 ? Math.round((stats.oWins / totalGames) * 100) : 0;

  return (
    <div className="stats-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div className="stats-container">
        {/* Player X Stats */}
        <div className="stat-box x-stat">
          <span className="stat-label">
            {gameMode === 'ai' ? 'YOU (X)' : playerXName || 'X'}
          </span>
          <span className="stat-value">{stats.xWins}</span>
          <span className="stat-label" style={{ fontSize: '9px', opacity: 0.7 }}>
            {xPercentage}% Win Rate
          </span>
        </div>

        {/* Draws */}
        <div className="stat-box draw-stat">
          <span className="stat-label">DRAWS</span>
          <span className="stat-value">{stats.draws}</span>
          <span className="stat-label" style={{ fontSize: '9px', opacity: 0.7 }}>
            {totalGames} Total Games
          </span>
        </div>

        {/* Player O Stats */}
        <div className="stat-box o-stat">
          <span className="stat-label">
            {gameMode === 'ai' ? 'AI (O)' : playerOName || 'O'}
          </span>
          <span className="stat-value">{stats.oWins}</span>
          <span className="stat-label" style={{ fontSize: '9px', opacity: 0.7 }}>
            {oPercentage}% Win Rate
          </span>
        </div>
      </div>

      {/* Streak and Action Controls */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <div className="streak-bar" style={{ flex: 1 }}>
          <span>CURRENT STREAK</span>
          <span className="streak-num">
            {/* SVG Flame */}
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
              style={{ display: 'inline-block', verticalAlign: 'middle' }}
            >
              <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z" />
              <path d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
            </svg>
            {stats.currentStreak} <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>(Max: {stats.maxStreak})</span>
          </span>
        </div>

        <button
          onClick={handleResetClick}
          className="btn btn-secondary"
          style={{
            padding: '10px 14px',
            fontSize: '12px',
            borderRadius: '12px',
            whiteSpace: 'nowrap',
            borderColor: isConfirming ? 'var(--color-x)' : 'var(--glass-border)',
            background: isConfirming ? 'rgba(255, 42, 133, 0.1)' : 'var(--glass-bg)',
            color: isConfirming ? 'var(--color-x)' : 'var(--text-primary)',
          }}
        >
          {isConfirming ? 'CONFIRM?' : 'RESET'}
        </button>
      </div>
    </div>
  );
};
export default StatsTracker;
