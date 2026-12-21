import React from 'react';
import { ExerciseMetadata } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { ExerciseHeaderIllustration } from './illustrations/ExerciseHeaderIllustration';
import { getExerciseInsight } from '../engine/exerciseContextInsights';
import { formatMathFormula } from '../utils/mathTypography';

interface DiscoverViewProps {
  exercise: ExerciseMetadata;
  onProceedToSolve: () => void;
  children?: React.ReactNode;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  exercise,
  onProceedToSolve,
  children
}) => {
  const { language, t } = useLanguage();
  const [layoutMode, setLayoutMode] = React.useState<'split' | 'stacked'>('split');
  const [isNarrativeCollapsed, setIsNarrativeCollapsed] = React.useState<boolean>(false);
  const insight = getExerciseInsight(exercise.id, exercise.categoryId);

  return (
    <section className="phase-view discover-view" aria-labelledby="discover-heading">
      <div className="view-intro discover-header-card">
        <div className="discover-intro-content">
          <h3 id="discover-heading" className="view-title">
            {language === 'es' ? '1. Definición Formal y Espacio de Búsqueda' : '1. Formal Definition & State Space'}
          </h3>
          <p className="view-lead">
            {language === 'es'
              ? 'Analizá la estructura formal del problema, su contexto teórico y experimentá con instancias interactivas para caracterizar las restricciones del dominio antes de diseñar el algoritmo.'
              : 'Analyze the formal structure of the problem, its theoretical context, and experiment with interactive instances to characterize domain constraints before designing the algorithm.'}
          </p>
        </div>
        <div className="discover-header-illustration-wrapper" aria-hidden="false">
          <ExerciseHeaderIllustration exerciseId={exercise.id} problemId={exercise.problemId} />
        </div>
      </div>

      <div className={`discover-grid ${isNarrativeCollapsed ? 'fullwidth-playground' : ''} ${layoutMode === 'stacked' ? 'stacked-layout' : ''}`}>
        {!isNarrativeCollapsed && (
          <div className="problem-narrative-card">
            <h4 style={{ margin: '0 0 0.75rem 0' }}>{language === 'es' ? 'Especificación del Problema' : 'Problem Specification'}</h4>
            <p className="problem-statement">{t(exercise.subtitle)}</p>

            <div className="formal-spec-box">
              <div className="formal-spec-row">
                <span className="formal-spec-label">
                  {language === 'es' ? 'Entrada formal' : 'Formal input'}
                </span>
                <span className="formal-spec-value">
                  {formatMathFormula(t(insight.formalInput))}
                </span>
              </div>
              <div className="formal-spec-row">
                <span className="formal-spec-label">
                  {language === 'es' ? 'Salida esperada' : 'Expected output'}
                </span>
                <span className="formal-spec-value">
                  {formatMathFormula(t(insight.formalOutput))}
                </span>
              </div>
            </div>

            <div className="academic-context-box">
              <h5 className="academic-context-heading">
                {language === 'es' ? 'Contexto y propiedad algorítmica' : 'Context & algorithmic property'}
              </h5>
              <p className="academic-context-history">
                {t(insight.historicalContext)}
              </p>
              <div className="academic-note-principle">
                <strong>{language === 'es' ? 'Propiedad central: ' : 'Core property: '}</strong>
                {t(insight.algorithmicPerspective)}
              </div>
              <div className="academic-note-pitfall">
                <strong>{language === 'es' ? 'Limitación del enfoque ingenuo: ' : 'Common heuristic pitfall: '}</strong>
                {t(insight.naiveTrapWarning)}
              </div>
            </div>
          </div>
        )}

        <div className={`interactive-playground-card ${isNarrativeCollapsed ? 'expanded-fullwidth' : ''}`}>
          <div className="playground-panel-header">
            <h4>{language === 'es' ? 'Espacio de Experimentación Interactiva' : 'Interactive Experimentation Playground'}</h4>
            <div className="playground-panel-controls">
              {!isNarrativeCollapsed && (
                <button
                  type="button"
                  className="btn-toggle-layout"
                  onClick={() => setLayoutMode((prev) => (prev === 'split' ? 'stacked' : 'split'))}
                  title={
                    layoutMode === 'split'
                      ? (language === 'es' ? 'Cambiar a vista apilada vertical (ancho completo)' : 'Switch to stacked view (full width)')
                      : (language === 'es' ? 'Cambiar a vista dividida en 2 columnas' : 'Switch to split side-by-side view')
                  }
                >
                  {layoutMode === 'split' ? (
                    <>
                      <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="btn-icon-svg" aria-hidden="true">
                        <rect x="3" y="3" width="14" height="6" rx="1" />
                        <rect x="3" y="11" width="14" height="6" rx="1" />
                      </svg>
                      <span>{language === 'es' ? 'Vista apilada' : 'Stacked view'}</span>
                    </>
                  ) : (
                    <>
                      <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="btn-icon-svg" aria-hidden="true">
                        <rect x="3" y="3" width="6" height="14" rx="1" />
                        <rect x="11" y="3" width="6" height="14" rx="1" />
                      </svg>
                      <span>{language === 'es' ? 'Vista dividida' : 'Split view'}</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                className={`btn-toggle-narrative ${isNarrativeCollapsed ? 'active' : ''}`}
                onClick={() => setIsNarrativeCollapsed(!isNarrativeCollapsed)}
                title={isNarrativeCollapsed
                  ? (language === 'es' ? 'Mostrar enunciado del problema' : 'Show problem statement')
                  : (language === 'es' ? 'Ocultar enunciado y expandir visualizador a ancho completo' : 'Hide problem and expand playground')}
              >
                {isNarrativeCollapsed ? (
                  <>
                    <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="btn-icon-svg" aria-hidden="true">
                      <rect x="2.5" y="3.5" width="15" height="13" rx="1" />
                      <line x1="8" y1="3.5" x2="8" y2="16.5" />
                    </svg>
                    <span>{language === 'es' ? 'Mostrar enunciado' : 'Show statement'}</span>
                  </>
                ) : (
                  <>
                    <svg width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="btn-icon-svg" aria-hidden="true">
                      <polyline points="13 3 17 3 17 7" />
                      <polyline points="7 17 3 17 3 13" />
                      <line x1="17" y1="3" x2="11.5" y2="8.5" />
                      <line x1="3" y1="17" x2="8.5" y2="11.5" />
                    </svg>
                    <span>{language === 'es' ? 'Ocultar enunciado' : 'Hide statement'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
          {children || (
            <div className="playground-placeholder">
              <p>
                {language === 'es'
                  ? 'Simulador interactivo del estado del problema.'
                  : 'Interactive problem state simulator.'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="phase-footer-action">
        <button
          type="button"
          className="btn-primary"
          onClick={onProceedToSolve}
        >
          {language === 'es' ? 'Comenzar Implementación en Resolver →' : 'Begin Implementation in Solve →'}
        </button>
      </div>
    </section>
  );
};

