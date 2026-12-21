import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { NQueensConflictType } from '../../engine/algorithms/nQueensTrace';
import './NQueensVisualizer.css';

interface ChessQueenIconProps {
  cx: number;
  cy: number;
  size: number;
  variant: 'placed' | 'candidate';
  hasConflict?: boolean;
}

/**
 * Vector silhouette of a Staunton-inspired chess queen (5-point coronet with
 * pearl finials, sculpted body, collar ring, and flared pedestal base).
 * Renders crisply at any board size without depending on OS Unicode glyphs.
 */
const ChessQueenIcon: React.FC<ChessQueenIconProps> = ({
  cx,
  cy,
  size,
  variant,
  hasConflict = false
}) => {
  const scale = size / 32;
  const fill =
    variant === 'placed'
      ? '#ffffff'
      : hasConflict
        ? 'var(--error)'
        : 'var(--warning)';
  const stroke =
    variant === 'placed'
      ? 'rgba(15, 23, 42, 0.3)'
      : 'none';

  return (
    <g
      transform={`translate(${cx - size / 2}, ${cy - size / 2}) scale(${scale})`}
      className={variant === 'candidate' ? 'queen-vector queen-vector-candidate' : 'queen-vector'}
      aria-hidden="true"
    >
      {/* Five crown pearls */}
      <circle cx="4.5" cy="9.5" r="1.95" fill={fill} stroke={stroke} strokeWidth={0.7} />
      <circle cx="9.8" cy="6.6" r="1.95" fill={fill} stroke={stroke} strokeWidth={0.7} />
      <circle cx="16" cy="5.2" r="2.15" fill={fill} stroke={stroke} strokeWidth={0.7} />
      <circle cx="22.2" cy="6.6" r="1.95" fill={fill} stroke={stroke} strokeWidth={0.7} />
      <circle cx="27.5" cy="9.5" r="1.95" fill={fill} stroke={stroke} strokeWidth={0.7} />

      {/* Five-pointed coronet body */}
      <path
        d="M5.2 11.4 L8.6 20.6 L23.4 20.6 L26.8 11.4 L21.7 16.4 L21.4 8.6 L17.6 15.8 L16 7.4 L14.4 15.8 L10.6 8.6 L10.3 16.4 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={0.7}
        strokeLinejoin="round"
      />

      {/* Sculpted collar and flared pedestal base */}
      <rect x="8.2" y="21.5" width="15.6" height="2.4" rx="1.1" fill={fill} stroke={stroke} strokeWidth={0.6} />
      <path
        d="M7.2 25.1 C10.4 24.4 21.6 24.4 24.8 25.1 L25.6 27.6 C21.8 28.4 10.2 28.4 6.4 27.6 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={0.7}
        strokeLinejoin="round"
      />
    </g>
  );
};

export type BoardConflictType = NQueensConflictType | 'row' | 'col' | 'diag';

export interface QueenConflictPair {
  row1: number;
  col1: number;
  row2: number;
  col2: number;
  type: BoardConflictType;
}

export interface NQueensBoardProps {
  n: number;
  board?: number[]; // board[row] = col, or -1 if empty (legacy/trace mode)
  queens?: Array<{ row: number; col: number }>; // Free manual placement coordinates
  currentRow?: number;
  currentCol?: number;
  conflictWith?: {
    row: number;
    col: number;
    type: NQueensConflictType;
  };
  conflicts?: QueenConflictPair[]; // Multiple collision laser rays
  isSolution?: boolean;
  onCellClick?: (row: number, col: number) => void;
  interactive?: boolean;
}

export const NQueensBoard: React.FC<NQueensBoardProps> = ({
  n,
  board,
  queens,
  currentRow = -1,
  currentCol = -1,
  conflictWith,
  conflicts = [],
  isSolution = false,
  onCellClick,
  interactive = false
}) => {
  const { language } = useLanguage();
  const cellSize = n <= 4 ? 76 : n <= 5 ? 68 : n <= 6 ? 62 : 54;
  const boardPixelSize = n * cellSize;

  return (
    <div className={`nqueens-board-wrapper ${isSolution ? 'solution-board' : ''}`}>
      <svg
        viewBox={`0 0 ${boardPixelSize} ${boardPixelSize}`}
        className="nqueens-board-svg"
        aria-label={language === 'es' ? `Tablero de ajedrez ${n} por ${n}` : `Chessboard ${n} by ${n}`}
        role="img"
      >
        {/* Board squares */}
        {Array.from({ length: n }).map((_, r) =>
          Array.from({ length: n }).map((__, c) => {
            const isDark = (r + c) % 2 === 1;
            const isCandidate = r === currentRow && c === currentCol;
            const isPlaced = queens
              ? queens.some((q) => q.row === r && q.col === c)
              : board
                ? board[r] === c
                : false;
            const inConflictList = conflicts.some(
              (cf) => (cf.row1 === r && cf.col1 === c) || (cf.row2 === r && cf.col2 === c)
            );
            const isConflictSource =
              (conflictWith && conflictWith.row === r && conflictWith.col === c) || inConflictList;
            const isConflictTarget = conflictWith && currentRow === r && currentCol === c;
            const isConflictedCandidate = isCandidate && !!conflictWith;

            let cellClass = `board-cell ${isDark ? 'cell-dark' : 'cell-light'}`;
            if (isSolution) cellClass += ' cell-solution';
            if (isConflictSource || isConflictTarget) cellClass += ' cell-conflict-source';
            if (isConflictedCandidate && !isPlaced) cellClass += ' cell-conflict-target';
            if (isCandidate && !conflictWith) cellClass += ' cell-candidate';

            return (
              <g
                key={`${r}-${c}`}
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-label={
                  interactive
                    ? language === 'es'
                      ? `Fila ${r}, Columna ${c}${isPlaced ? ', con reina' : ', vacía'}`
                      : `Row ${r}, Column ${c}${isPlaced ? ', with queen' : ', empty'}`
                    : undefined
                }
                onClick={() => interactive && onCellClick?.(r, c)}
                onKeyDown={(e) => {
                  if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onCellClick?.(r, c);
                  }
                }}
                style={{ cursor: interactive ? 'pointer' : 'default', outline: 'none' }}
              >
                <rect
                  x={c * cellSize}
                  y={r * cellSize}
                  width={cellSize}
                  height={cellSize}
                  className={cellClass}
                />

                {/* Coordinate indicators along borders */}
                {c === 0 && (
                  <text
                    x={c * cellSize + 3}
                    y={r * cellSize + 12}
                    className="cell-coord-text"
                    aria-hidden="true"
                  >
                    {r}
                  </text>
                )}
                {r === n - 1 && (
                  <text
                    x={(c + 1) * cellSize - 10}
                    y={(r + 1) * cellSize - 3}
                    className="cell-coord-text"
                    aria-hidden="true"
                  >
                    {c}
                  </text>
                )}

                {/* Placed Queen */}
                {isPlaced && (
                  <g
                    className="queen-glyph-group"
                    role="img"
                    aria-label={language === 'es' ? `Reina en fila ${r}, columna ${c}` : `Queen at row ${r}, column ${c}`}
                  >
                    <circle
                      cx={c * cellSize + cellSize / 2}
                      cy={r * cellSize + cellSize / 2}
                      r={cellSize * 0.39}
                      className={`queen-bg-circle ${isSolution ? 'solution-circle' : ''} ${isConflictSource || isConflictTarget ? 'conflict-circle' : ''}`}
                    />
                    <ChessQueenIcon
                      cx={c * cellSize + cellSize / 2}
                      cy={r * cellSize + cellSize / 2}
                      size={cellSize * 0.56}
                      variant="placed"
                      hasConflict={Boolean(isConflictSource || isConflictTarget)}
                    />
                    {(isConflictSource || isConflictTarget) && (
                      <circle
                        cx={c * cellSize + cellSize - 8}
                        cy={r * cellSize + 8}
                        r={5}
                        fill="var(--error-solid, var(--error))"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                    )}
                  </g>
                )}

                {/* Candidate Queen being tested */}
                {isCandidate && !isPlaced && (
                  <g
                    className="candidate-glyph-group"
                    role="img"
                    aria-label={language === 'es' ? `Reina candidata en fila ${r}, columna ${c}` : `Candidate queen at row ${r}, column ${c}`}
                  >
                    <circle
                      cx={c * cellSize + cellSize / 2}
                      cy={r * cellSize + cellSize / 2}
                      r={cellSize * 0.37}
                      className={`candidate-bg-circle ${conflictWith ? 'conflict-candidate-circle' : ''}`}
                    />
                    <ChessQueenIcon
                      cx={c * cellSize + cellSize / 2}
                      cy={r * cellSize + cellSize / 2}
                      size={cellSize * 0.52}
                      variant="candidate"
                      hasConflict={Boolean(conflictWith)}
                    />
                  </g>
                )}
              </g>
            );
          })
        )}

        {/* Multiple Conflict Rays (for free interactive placement) */}
        {conflicts.map((cf, idx) => (
          <line
            key={`cf-ray-${idx}-${cf.row1}-${cf.col1}-${cf.row2}-${cf.col2}`}
            x1={cf.col1 * cellSize + cellSize / 2}
            y1={cf.row1 * cellSize + cellSize / 2}
            x2={cf.col2 * cellSize + cellSize / 2}
            y2={cf.row2 * cellSize + cellSize / 2}
            className="conflict-ray-line"
            style={{ pointerEvents: 'none' }}
          />
        ))}

        {/* Conflict Ray indicator connecting candidate and conflicting queen (trace mode) */}
        {conflictWith && currentRow >= 0 && currentCol >= 0 && (
          <line
            x1={conflictWith.col * cellSize + cellSize / 2}
            y1={conflictWith.row * cellSize + cellSize / 2}
            x2={currentCol * cellSize + cellSize / 2}
            y2={currentRow * cellSize + cellSize / 2}
            className="conflict-ray-line"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* Outer framing border */}
        <rect
          x={0}
          y={0}
          width={boardPixelSize}
          height={boardPixelSize}
          fill="none"
          stroke="var(--board-border-strong)"
          strokeWidth={3}
          pointerEvents="none"
        />
      </svg>
    </div>
  );
};
