import { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import GameBoard from './components/GameBoard';
import StatsTracker from './components/StatsTracker';
import { soundManager } from './utils/soundEffects';
import type { Difficulty } from './utils/minimax';

interface GameConfig {
  mode: 'pvp' | 'ai';
  difficulty: Difficulty;
  playerXName: string;
  playerOName: string;
  startingSymbol: 'X' | 'O';
}

interface MatchStats {
  xWins: number;
  oWins: number;
  draws: number;
  currentStreak: number;
  maxStreak: number;
}

const DEFAULT_STATS: MatchStats = {
  xWins: 0,
  oWins: 0,
  draws: 0,
  currentStreak: 0,
  maxStreak: 0,
};

function App() {
  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const savedTheme = localStorage.getItem('ttt_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    // Default to dark mode
    return 'dark';
  });

  // Sound settings
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const savedSound = localStorage.getItem('ttt_sound_enabled');
    return savedSound !== 'false'; // Default to true
  });

  // Game flow states
  const [activeScreen, setActiveScreen] = useState<'lobby' | 'game'>('lobby');
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);

  // Statistics tracker
  const [stats, setStats] = useState<MatchStats>(() => {
    const savedStats = localStorage.getItem('ttt_stats');
    if (savedStats) {
      try {
        return JSON.parse(savedStats);
      } catch (e) {
        console.warn("Failed to parse statistics:", e);
      }
    }
    return DEFAULT_STATS;
  });

  // Player Names Cache
  const [savedXName, setSavedXName] = useState<string>(() => localStorage.getItem('ttt_saved_x_name') || '');
  const [savedOName, setSavedOName] = useState<string>(() => localStorage.getItem('ttt_saved_o_name') || '');

  // Synchronize theme attribute on HTML body element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ttt_theme', theme);
  }, [theme]);

  // Synchronize sound settings with synthesizer manager
  useEffect(() => {
    soundManager.setMute(!soundEnabled);
    localStorage.setItem('ttt_sound_enabled', String(soundEnabled));
  }, [soundEnabled]);

  // Synchronize statistics with local storage
  useEffect(() => {
    localStorage.setItem('ttt_stats', JSON.stringify(stats));
  }, [stats]);

  // Toggle theme utility
  const handleToggleTheme = () => {
    soundManager.playClick();
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Toggle sound utility
  const handleToggleSound = () => {
    setSoundEnabled(prev => !prev);
  };

  // Launching game event
  const handleStartGame = (config: GameConfig) => {
    setGameConfig(config);
    
    // Save names to cache
    if (config.mode === 'pvp') {
      setSavedXName(config.playerXName);
      setSavedOName(config.playerOName);
      localStorage.setItem('ttt_saved_x_name', config.playerXName);
      localStorage.setItem('ttt_saved_o_name', config.playerOName);
    } else {
      if (config.startingSymbol === 'X') {
        setSavedXName(config.playerXName);
        localStorage.setItem('ttt_saved_x_name', config.playerXName);
      } else {
        setSavedOName(config.playerOName);
        localStorage.setItem('ttt_saved_o_name', config.playerOName);
      }
    }

    setActiveScreen('game');
  };

  // Post match stats logging
  const handleGameEnd = (winnerSymbol: string | null) => {
    setStats((prev) => {
      let xWins = prev.xWins;
      let oWins = prev.oWins;
      let draws = prev.draws;
      let currentStreak = prev.currentStreak;

      if (winnerSymbol === 'X') {
        xWins++;
        // If human is X (or playing PVP), streak increases. Otherwise, if playing AI and AI wins, streak resets
        if (gameConfig?.mode === 'pvp' || gameConfig?.startingSymbol === 'X') {
          currentStreak++;
        } else {
          currentStreak = 0; // AI won, streak resets
        }
      } else if (winnerSymbol === 'O') {
        oWins++;
        if (gameConfig?.mode === 'pvp' || gameConfig?.startingSymbol === 'O') {
          currentStreak++;
        } else {
          currentStreak = 0; // AI won, streak resets
        }
      } else {
        draws++;
        // Draw preserves or resets streak? In traditional matches, draw doesn't reset but doesn't increment.
        // Let's preserve streak on draw, or let's keep it steady.
      }

      const maxStreak = Math.max(prev.maxStreak, currentStreak);

      return {
        xWins,
        oWins,
        draws,
        currentStreak,
        maxStreak,
      };
    });
  };

  // Clean wipe persistent metrics
  const handleResetStats = () => {
    setStats(DEFAULT_STATS);
  };

  return (
    <>
      {/* Background neon dynamic lighting bubbles */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="bubble bubble-1" />
        <div className="bubble bubble-2" />
        <div className="bubble bubble-3" />
      </div>

      <div className="app-wrapper">
        {/* Global Navigation Header bar */}
        <header className="header">
          <div className="logo">
            NEON <span>TIC-TAC-TOE</span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {/* Theme Toggle */}
            <button
              onClick={handleToggleTheme}
              className="btn btn-icon-only"
              title={theme === 'dark' ? 'Activate Light Theme' : 'Activate Dark Theme'}
              aria-label={theme === 'dark' ? 'Activate Light Theme' : 'Activate Dark Theme'}
            >
              {theme === 'dark' ? (
                // Sun Icon
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                // Moon Icon
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* Dashboard Lobby Screen */}
        {activeScreen === 'lobby' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Dashboard
              onStartGame={handleStartGame}
              savedXName={savedXName}
              savedOName={savedOName}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
            />

            {/* Scorecard Widget visible on Lobby */}
            <div className="glass-panel" style={{ padding: '20px' }}>
              <h3
                style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: 'var(--text-secondary)',
                  letterSpacing: '1px',
                  marginBottom: '14px',
                  textAlign: 'center',
                }}
              >
                YOUR STATS HISTORY
              </h3>
              <StatsTracker
                stats={stats}
                playerXName={savedXName}
                playerOName={savedOName}
                gameMode="pvp" // Neutral format for displaying scores
                onResetStats={handleResetStats}
              />
            </div>
          </div>
        )}

        {/* Active Board Gameplay Screen */}
        {activeScreen === 'game' && gameConfig && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <GameBoard
              mode={gameConfig.mode}
              difficulty={gameConfig.difficulty}
              playerXName={gameConfig.playerXName}
              playerOName={gameConfig.playerOName}
              startingSymbol={gameConfig.startingSymbol}
              onGameEnd={handleGameEnd}
              onExit={() => setActiveScreen('lobby')}
            />

            {/* In-game stats tracking */}
            <div className="glass-panel" style={{ padding: '20px' }}>
              <StatsTracker
                stats={stats}
                playerXName={gameConfig.playerXName}
                playerOName={gameConfig.playerOName}
                gameMode={gameConfig.mode}
                onResetStats={handleResetStats}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
