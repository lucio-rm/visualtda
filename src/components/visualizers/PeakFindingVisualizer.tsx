import React, { useMemo } from 'react';
import { TraceScrubber } from '../TraceScrubber';
import {
  generatePeakFindingTrace,
  PeakFindingStepData,
  DEFAULT_PEAK_ARRAY
} from '../../engine/algorithms/peakFindingTrace';
import { useTraceTimeline } from '../../hooks/useTraceTimeline';
import { useLanguage } from '../../i18n/LanguageContext';
import './PeakFindingVisualizer.css';
import { PlayPauseIcon, ResetIcon, StepBackIcon, StepForwardIcon } from '../common/PlaybackIcons';

export const PeakFindingVisualizer: React.FC = () => {
  const { language } = useLanguage();
  const timeline = useMemo(() => generatePeakFindingTrace(DEFAULT_PEAK_ARRAY), []);

  const {
    currentStepIndex,
    totalSteps,
    currentEvent,
    isPlaying,
    playbackSpeed,
    togglePlay,
    stepForward,
    stepBackward,
    goToStep,
    reset,
    setSpeed
  } = useTraceTimeline<PeakFindingStepData>(timeline, {
    baseIntervalMs: 800,
    enableKeyboardShortcuts: true
  });

  const data = currentEvent?.data;
  const array = data?.array || DEFAULT_PEAK_ARRAY;
  const start = data?.start ?? 0;
  const end = data?.end ?? array.length - 1;
  const mid = data?.mid ?? null;
  const leftVal = data?.leftVal ?? null;
  const rightVal = data?.rightVal ?? null;
  const decision = data?.decision || 'INIT';
  const foundIndex = data?.foundIndex ?? null;

  const maxVal = Math.max(...array, 1);

  return (
    <div
      className="peak-finding-visualizer"
      role="region"
      aria-label={language === 'es' ? 'Visualizador de Búsqueda de Picos' : 'Peak Finding Visualizer'}
    >
      {/* Top Header */}
      <div className="visualizer-header">
        <div className="phase-indicator">
          <span className="phase-badge-label">
            {language === 'es' ? 'Fase DyC:' : 'D&C Phase:'}
          </span>
          <span className="phase-badge-name">{decision.replace(/_/g, ' ')}</span>
        </div>
        <div className="status-counter">
          {language === 'es' ? 'Ventana Activa:' : 'Active Window:'}{' '}
          <strong>[{start}, {end}]</strong> |{' '}
          {language === 'es' ? 'Tamaño:' : 'Size:'}{' '}
          <span className="size-highlight">{Math.max(0, end - start + 1)}</span>
        </div>
      </div>

      {/* Elevation Profile / Mountain Bars */}
      <div className="mountain-chart-wrapper">
        <div className="chart-legend">
          <span>{language === 'es' ? 'Perfil de Valores del Arreglo' : 'Array Value Profile'}</span>
          <div className="legend-pills">
            <span className="pill-item pill-window">
              <span className="pill-dot dot-active"></span>
              {language === 'es' ? 'Ventana [l, r]' : 'Window [l, r]'}
            </span>
            <span className="pill-item pill-mid">
              <span className="pill-dot dot-mid"></span>
              {language === 'es' ? 'Punto Medio' : 'Midpoint'}
            </span>
            <span className="pill-item pill-peak">
              <span className="pill-dot dot-peak"></span>
              {language === 'es' ? 'Pico Confirmado' : 'Confirmed Peak'}
            </span>
          </div>
        </div>

        <div className="mountain-bars-container">
          {array.map((val, idx) => {
            const isWithinWindow = idx >= start && idx <= end;
            const isMid = idx === mid;
            const isPeak = idx === foundIndex;
            const isLeftNeighbor = mid !== null && idx === mid - 1;
            const isRightNeighbor = mid !== null && idx === mid + 1;

            const heightPct = Math.max(15, Math.round((val / maxVal) * 100));

            let barClass = 'mountain-bar-col';
            if (!isWithinWindow) barClass += ' bar-discarded';
            if (isWithinWindow) barClass += ' bar-active-window';
            if (isMid) barClass += ' bar-mid';
            if (isPeak) barClass += ' bar-peak';
            if (isLeftNeighbor || isRightNeighbor) barClass += ' bar-neighbor';

            return (
              <div key={idx} className={barClass}>
                {isPeak && (
                  <div className="peak-crown" title={language === 'es' ? 'Pico local confirmado' : 'Confirmed local peak'}>
                    ▲
                  </div>
                )}
                <div className="bar-value-bubble">{val}</div>
                <div
                  className="bar-column"
                  style={{ height: `${heightPct}%` }}
                ></div>
                <div className="bar-index-tag">
                  [{idx}]
                  {idx === start && <span className="idx-marker">l</span>}
                  {idx === end && <span className="idx-marker">r</span>}
                  {isMid && <span className="idx-marker m-marker">m</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Comparison Callout */}
      {mid !== null && (
        <div className="gradient-evaluation-card">
          <div className="eval-title">
            {language === 'es'
              ? 'Evaluación del Gradiente (Pendiente Ascendente):'
              : 'Gradient Evaluation (Uphill Walk):'}
          </div>
          <div className="eval-row">
            <div className={`eval-cell ${leftVal !== null && leftVal > array[mid] ? 'uphill-target' : ''}`}>
              <span className="eval-label">A[m - 1] (Izq)</span>
              <span className="eval-value">{leftVal ?? '∅'}</span>
              {leftVal !== null && leftVal > array[mid] && (
                <span className="arrow-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="16" y1="10" x2="4.5" y2="10" />
                    <polyline points="9.5 5 4.5 10 9.5 15" />
                  </svg>
                  <span>{language === 'es' ? 'Sube' : 'Uphill'}</span>
                </span>
              )}
            </div>

            <div className="eval-cell cell-center-mid">
              <span className="eval-label">A[m] (Centro)</span>
              <span className="eval-value mid-val-highlight">{array[mid]}</span>
              {decision === 'PEAK_FOUND' && (
                <span className="peak-badge">{language === 'es' ? 'PICO LOCAL' : 'LOCAL PEAK'}</span>
              )}
            </div>

            <div className={`eval-cell ${rightVal !== null && rightVal > array[mid] ? 'uphill-target' : ''}`}>
              <span className="eval-label">A[m + 1] (Der)</span>
              <span className="eval-value">{rightVal ?? '∅'}</span>
              {rightVal !== null && rightVal > array[mid] && (
                <span className="arrow-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <span>{language === 'es' ? 'Sube' : 'Uphill'}</span>
                  <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="4" y1="10" x2="15.5" y2="10" />
                    <polyline points="10.5 5 15.5 10 10.5 15" />
                  </svg>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Narrative Event Box */}
      <div className="narrative-box">
        <p className="narrative-text">
          {currentEvent?.message?.[language] || currentEvent?.message?.es}
        </p>
      </div>

      {/* Peak Existence Invariant Rationale Card (Section 12, 23 & 44) */}
      <div style={{ marginTop: '0.75rem', marginBottom: '0.75rem', padding: '0.85rem 1rem', background: 'var(--surface-hover)', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '0.85rem', lineHeight: 1.5 }}>
        <strong>{language === 'es' ? 'Fundamento: Invariante de Existencia de Pico y Búsqueda O(log n):' : 'Rationale: Peak Existence Invariant & O(log n) Search:'}</strong>{' '}
        {language === 'es'
          ? 'Si el elemento central A[m] no es un pico porque su vecino A[m+1] > A[m], la mitad derecha [m+1..r] garantiza contener al menos un pico local. Demostración: si ningún elemento a la derecha fuera pico, la secuencia debería crecer estrictamente hasta el extremo final A[r], en cuyo caso A[r] es necesariamente un pico por borde. Descartar la mitad contraria es formalmente seguro, resolviendo el problema en T(n) = T(n/2) + O(1) ⇒ O(log n).'
          : 'If central element A[m] is not a peak because A[m+1] > A[m], the right half [m+1..r] is guaranteed to contain at least one local peak. Proof: if no right-half element were a peak, values would strictly increase until boundary A[r], making A[r] a peak. Discarding the opposite half is invariant-safe, yielding recurrence T(n) = T(n/2) + O(1) ⇒ O(log n).'}
      </div>

      {/* Playback Controls */}
      <div className="controls-bar">
        <button
          className="btn-control"
          onClick={reset}
          title={language === 'es' ? 'Reiniciar (r)' : 'Reset (r)'}
          aria-label={language === 'es' ? 'Reiniciar' : 'Reset'}
        >
          <ResetIcon />
        </button>
        <button
          className="btn-control"
          onClick={stepBackward}
          disabled={currentStepIndex === 0}
          title={language === 'es' ? 'Paso anterior (←)' : 'Step backward (←)'}
          aria-label={language === 'es' ? 'Paso anterior' : 'Step backward'}
        >
          <StepBackIcon />
        </button>
        <button
          className={`btn-control btn-play ${isPlaying ? 'is-playing' : ''}`}
          onClick={togglePlay}
          title={isPlaying ? (language === 'es' ? 'Pausar (Espacio)' : 'Pause (Space)') : (language === 'es' ? 'Reproducir (Espacio)' : 'Play (Space)')}
          aria-label={isPlaying ? (language === 'es' ? 'Pausar' : 'Pause') : (language === 'es' ? 'Reproducir' : 'Play')}
        >
          <PlayPauseIcon isPlaying={isPlaying} />
        </button>
        <button
          className="btn-control"
          onClick={stepForward}
          disabled={currentStepIndex === totalSteps - 1}
          title={language === 'es' ? 'Paso siguiente (→)' : 'Step forward (→)'}
          aria-label={language === 'es' ? 'Paso siguiente' : 'Step forward'}
        >
          <StepForwardIcon />
        </button>

        <div className="timeline-slider-wrapper">
          <TraceScrubber
            currentStepIndex={currentStepIndex}
            totalSteps={totalSteps}
            onSeek={goToStep}
            language={language}
            showCounter={false}
            ariaLabel={language === 'es' ? 'Línea de tiempo de ejecución' : 'Execution timeline'}
          />
          <span className="step-counter">
            {currentStepIndex + 1} / {totalSteps}
          </span>
        </div>

        <div className="speed-selector">
          <span className="speed-label">{language === 'es' ? 'Vel:' : 'Speed:'}</span>
          <div className="segmented-control speed-segmented-control" role="group" aria-label={language === 'es' ? 'Velocidad' : 'Speed'}>
            {[0.5, 1, 1.5, 2].map((spd) => (
              <button
                key={spd}
                type="button"
                className={`segmented-btn ${playbackSpeed === spd ? 'active' : ''}`}
                onClick={() => setSpeed(spd)}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
