import React from 'react';

interface PlayPauseIconProps {
  isPlaying: boolean;
  size?: number;
}

interface SimpleIconProps {
  size?: number;
}

/**
 * Geometric SVG playback icons with accessible visually-hidden symbol tokens.
 * Visually renders crisp vector controls across all OS/font combinations while
 * preserving canonical symbol textContent for screen readers and E2E selectors.
 */
export const PlayPauseIcon: React.FC<PlayPauseIconProps> = ({ isPlaying, size = 18 }) => (
  <>
    {isPlaying ? (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        className="playback-svg-icon"
        aria-hidden="true"
      >
        <rect x="4" y="3" width="4.4" height="14" rx="1" fill="currentColor" />
        <rect x="11.6" y="3" width="4.4" height="14" rx="1" fill="currentColor" />
      </svg>
    ) : (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        className="playback-svg-icon"
        aria-hidden="true"
      >
        <polygon points="5.2,3.2 16.6,10 5.2,16.8" fill="currentColor" />
      </svg>
    )}
    <span className="sr-only">{isPlaying ? '❚❚' : '▶'}</span>
  </>
);

export const ResetIcon: React.FC<SimpleIconProps> = ({ size = 16 }) => (
  <>
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="playback-svg-icon"
      aria-hidden="true"
    >
      <path d="M4.2 8.2A6.3 6.3 0 1 1 5.4 14.3" />
      <polyline points="3.5 4.2 4.1 8.5 8.4 7.9" />
    </svg>
    <span className="sr-only">↺</span>
  </>
);

export const StepBackIcon: React.FC<SimpleIconProps> = ({ size = 16 }) => (
  <>
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="playback-svg-icon"
      aria-hidden="true"
    >
      <line x1="15.5" y1="10" x2="4.8" y2="10" />
      <polyline points="9.5 5.2 4.6 10 9.5 14.8" />
    </svg>
    <span className="sr-only">←</span>
  </>
);

export const StepForwardIcon: React.FC<SimpleIconProps> = ({ size = 16 }) => (
  <>
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="playback-svg-icon"
      aria-hidden="true"
    >
      <line x1="4.5" y1="10" x2="15.2" y2="10" />
      <polyline points="10.5 5.2 15.4 10 10.5 14.8" />
    </svg>
    <span className="sr-only">→</span>
  </>
);
