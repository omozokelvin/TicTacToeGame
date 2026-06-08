import React from 'react';

interface TileProps {
  value: string | null;
  onClick: () => void;
  isHighlighted: boolean;
  hoverSymbol: string | null;
  disabled: boolean;
}

export const Tile: React.FC<TileProps> = ({
  value,
  onClick,
  isHighlighted,
  hoverSymbol,
  disabled,
}) => {
  const isOccupied = value !== null;

  return (
    <button
      onClick={!isOccupied && !disabled ? onClick : undefined}
      className={`tile ${isOccupied ? 'occupied' : ''} ${
        isHighlighted ? 'winner-tile highlighted' : ''
      }`}
      disabled={disabled}
      aria-label={isOccupied ? `Square marked ${value}` : 'Empty square'}
    >
      {/* SVG Definitions for neon gradients */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="x-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff2a85" />
            <stop offset="100%" stopColor="#ff7300" />
          </linearGradient>
          <linearGradient id="o-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00f0ff" />
            <stop offset="100%" stopColor="#0072ff" />
          </linearGradient>
        </defs>
      </svg>

      {/* Render Player X Marker */}
      {value === 'X' && (
        <svg viewBox="0 0 100 100" className="marker-svg">
          <line x1="20" y1="20" x2="80" y2="80" className="x-line-1" />
          <line x1="80" y1="20" x2="20" y2="80" className="x-line-2" />
        </svg>
      )}

      {/* Render Player O Marker */}
      {value === 'O' && (
        <svg viewBox="0 0 100 100" className="marker-svg">
          <circle cx="50" cy="50" r="30" className="o-circle" />
        </svg>
      )}

      {/* Render Ghost Hover Indicator */}
      {!isOccupied && hoverSymbol && (
        <div className="tile-ghost">
          {hoverSymbol === 'X' ? (
            <svg viewBox="0 0 100 100" className="marker-svg" style={{ opacity: 0.3 }}>
              <line
                x1="20"
                y1="20"
                x2="80"
                y2="80"
                stroke="var(--color-x)"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <line
                x1="80"
                y1="20"
                x2="20"
                y2="80"
                stroke="var(--color-x)"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 100 100" className="marker-svg" style={{ opacity: 0.3 }}>
              <circle
                cx="50"
                cy="50"
                r="30"
                stroke="var(--color-o)"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          )}
        </div>
      )}
    </button>
  );
};
export default Tile;
