import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  exportPortfolioData,
  exportPortfolioMarkdown,
  importPortfolioData,
  clearAllLocalUserData,
  triggerDownload
} from '../utils/portfolioExportImport';
import './PortfolioModal.css';

interface PortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'portfolio' | 'shortcuts';
}

export const PortfolioModal: React.FC<PortfolioModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'shortcuts'
}) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'portfolio' | 'shortcuts'>(initialTab);
  const [confirmClearStep, setConfirmClearStep] = useState(false);
  const [clearDoneNotice, setClearDoneNotice] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [, setRefreshTick] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
    setConfirmClearStep(false);
    setClearDoneNotice(false);
    setImportFeedback(null);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pkg = exportPortfolioData();

  const handleDownloadJson = () => {
    const jsonStr = JSON.stringify(pkg, null, 2);
    const dateStr = new Date().toISOString().split('T')[0];
    triggerDownload(jsonStr, `visual-tda-portfolio-${dateStr}.json`, 'application/json');
  };

  const handleDownloadMarkdown = () => {
    const mdStr = exportPortfolioMarkdown(language);
    const dateStr = new Date().toISOString().split('T')[0];
    triggerDownload(mdStr, `visual-tda-soluciones-${dateStr}.md`, 'text/markdown');
  };

  const handleConfirmClearLocalData = () => {
    clearAllLocalUserData();
    setConfirmClearStep(false);
    setImportFeedback(null);
    setClearDoneNotice(true);
    setRefreshTick((n) => n + 1);
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rawText = await file.text();
      const result = importPortfolioData(rawText);
      if (result.success) {
        setImportFeedback({
          type: 'success',
          message:
            language === 'es'
              ? `Portafolio importado correctamente (${result.importedCount} registros sincronizados).`
              : `Portfolio imported successfully (${result.importedCount} records synchronized).`
        });
        setClearDoneNotice(false);
        setRefreshTick((n) => n + 1);
      } else {
        setImportFeedback({
          type: 'error',
          message:
            result.error ||
            (language === 'es' ? 'No se pudo validar el archivo JSON.' : 'Could not validate the JSON file.')
        });
      }
    } catch {
      setImportFeedback({
        type: 'error',
        message:
          language === 'es'
            ? 'No se pudo leer el archivo seleccionado.'
            : 'Could not read the selected file.'
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="portfolio-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="portfolio-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-modal-title"
      >
        <div className="portfolio-modal-header">
          <div className="portfolio-modal-title-wrap">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
              <path d="M6 6h10" />
              <path d="M6 10h10" />
            </svg>
            <h3 id="portfolio-modal-title" className="portfolio-modal-title">
              {language === 'es'
                ? 'Portafolio y Atajos de Teclado'
                : 'Portfolio & Keyboard Shortcuts'}
            </h3>
          </div>
          <button
            type="button"
            className="portfolio-close-btn"
            onClick={onClose}
            aria-label={language === 'es' ? 'Cerrar modal' : 'Close modal'}
          >
            ✕
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="portfolio-tabs-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'shortcuts'}
            className={`portfolio-tab-btn ${activeTab === 'shortcuts' ? 'active' : ''}`}
            onClick={() => setActiveTab('shortcuts')}
          >
            {language === 'es' ? 'Atajos de Teclado' : 'Keyboard Shortcuts'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'portfolio'}
            className={`portfolio-tab-btn ${activeTab === 'portfolio' ? 'active' : ''}`}
            onClick={() => setActiveTab('portfolio')}
          >
            {language === 'es' ? 'Exportar Trabajo' : 'Export Work'}
          </button>
        </div>

        <div className="portfolio-modal-body">
          {activeTab === 'shortcuts' ? (
            <div className="shortcuts-content-section">
              <p className="shortcuts-lead">
                {language === 'es'
                  ? 'Acelerá tu flujo de estudio e investigación con estos atajos globales disponibles en la plataforma:'
                  : 'Boost your algorithm study workflow with global platform shortcuts:'}
              </p>

              <div className="shortcuts-table-wrap">
                <table className="shortcuts-table">
                  <thead>
                    <tr>
                      <th>{language === 'es' ? 'Atajo' : 'Shortcut'}</th>
                      <th>{language === 'es' ? 'Acción' : 'Action'}</th>
                      <th>{language === 'es' ? 'Contexto' : 'Context'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><kbd>Ctrl</kbd> + <kbd>K</kbd></td>
                      <td>{language === 'es' ? 'Búsqueda rápida de ejercicios' : 'Quick exercise search'}</td>
                      <td>{language === 'es' ? 'Global' : 'Global'}</td>
                    </tr>
                    <tr>
                      <td><kbd>Ctrl</kbd> + <kbd>Enter</kbd></td>
                      <td>{language === 'es' ? 'Ejecutar pruebas rápidas sobre la solución' : 'Run test suite on current solution'}</td>
                      <td>{language === 'es' ? 'Fase Resolver' : 'Solve Phase'}</td>
                    </tr>
                    <tr>
                      <td><kbd>{language === 'es' ? 'Espacio' : 'Space'}</kbd></td>
                      <td>{language === 'es' ? 'Reproducir / Pausar traza algorítmica' : 'Play / Pause algorithm trace'}</td>
                      <td>{language === 'es' ? 'Fase Comprender' : 'Understand Phase'}</td>
                    </tr>
                    <tr>
                      <td><kbd>→</kbd> / <kbd>←</kbd></td>
                      <td>{language === 'es' ? 'Paso siguiente / anterior en la línea de tiempo' : 'Step forward / backward in timeline'}</td>
                      <td>{language === 'es' ? 'Fase Comprender' : 'Understand Phase'}</td>
                    </tr>
                    <tr>
                      <td><kbd>R</kbd></td>
                      <td>{language === 'es' ? 'Reiniciar traza al paso inicial' : 'Reset trace to initial step'}</td>
                      <td>{language === 'es' ? 'Fase Comprender' : 'Understand Phase'}</td>
                    </tr>
                    <tr>
                      <td><kbd>Home</kbd> / <kbd>End</kbd></td>
                      <td>{language === 'es' ? 'Saltar al inicio / fin de la traza' : 'Jump to start / end of trace'}</td>
                      <td>{language === 'es' ? 'Fase Comprender' : 'Understand Phase'}</td>
                    </tr>
                    <tr>
                      <td><kbd>?</kbd></td>
                      <td>{language === 'es' ? 'Abrir este menú de atajos de teclado' : 'Open keyboard shortcuts menu'}</td>
                      <td>{language === 'es' ? 'Global' : 'Global'}</td>
                    </tr>
                    <tr>
                      <td><kbd>Esc</kbd></td>
                      <td>{language === 'es' ? 'Cerrar ventanas y modales' : 'Close modals and windows'}</td>
                      <td>{language === 'es' ? 'Global' : 'Global'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="portfolio-content-section">
              {/* Summary Stats */}
              <div className="portfolio-stats-grid">
                <div className="portfolio-stat-box">
                  <span className="p-stat-value">{pkg.summary.completedCount}</span>
                  <span className="p-stat-label">
                    {language === 'es' ? 'Ejercicios Completados' : 'Completed Exercises'}
                  </span>
                </div>
                <div className="portfolio-stat-box">
                  <span className="p-stat-value">{pkg.summary.attemptsCount}</span>
                  <span className="p-stat-label">
                    {language === 'es' ? 'Intentos Registrados' : 'Recorded Attempts'}
                  </span>
                </div>
                <div className="portfolio-stat-box">
                  <span className="p-stat-value">{pkg.summary.totalMeaningfulLines}</span>
                  <span className="p-stat-label">
                    {language === 'es' ? 'Líneas Significativas' : 'Meaningful Lines'}
                  </span>
                </div>
                <div className="portfolio-stat-box">
                  <span className="p-stat-value">
                    {Object.keys(pkg.approvedSolutions).length}
                  </span>
                  <span className="p-stat-label">
                    {language === 'es' ? 'Soluciones Aprobadas' : 'Approved Solutions'}
                  </span>
                </div>
              </div>

              {/* Export & Import Actions */}
              <div className="portfolio-action-card">
                <h4>{language === 'es' ? 'Exportar e Importar Portafolio' : 'Export & Import Portfolio'}</h4>
                <p>
                  {language === 'es'
                    ? 'Descargá un reporte en Markdown o una copia JSON de tu progreso, o restaurá una copia JSON validada desde otro equipo.'
                    : 'Download a Markdown report or JSON backup of your progress, or restore a validated JSON backup from another device.'}
                </p>
                <div className="portfolio-btn-row">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleDownloadMarkdown}
                  >
                    {language === 'es' ? 'Exportar Reporte Markdown' : 'Export Markdown Report'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleDownloadJson}
                  >
                    {language === 'es' ? 'Descargar Copia JSON' : 'Download JSON Backup'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary portfolio-import-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {language === 'es' ? 'Importar Copia JSON' : 'Import JSON Backup'}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportJsonFile}
                    aria-label={language === 'es' ? 'Seleccionar archivo JSON de portafolio' : 'Select portfolio JSON file'}
                    style={{ display: 'none' }}
                  />
                </div>
                {importFeedback && (
                  <div className={`portfolio-alert ${importFeedback.type}`} role="status">
                    {importFeedback.message}
                  </div>
                )}
              </div>

              {/* Shared-Computer Cleanup Control */}
              <div
                className="portfolio-action-card"
                style={{
                  marginTop: '1rem',
                  borderColor: 'rgba(239, 68, 68, 0.35)'
                }}
              >
                <h4>
                  {language === 'es'
                    ? 'Computadora compartida / Datos locales'
                    : 'Shared Computer / Local Browser Data'}
                </h4>
                <p>
                  {language === 'es'
                    ? 'Tu progreso, código guardado, intentos y preferencias permanecen almacenados localmente en este navegador. Si estás usando una computadora de laboratorio o aula compartida, podés borrarlos explícitamente.'
                    : 'Your progress, saved code, attempts, and preferences remain stored locally in this browser. If you are using a shared lab computer, you can clear them explicitly.'}
                </p>

                {clearDoneNotice && (
                  <p role="status" style={{ color: 'var(--success)', fontWeight: 600, marginBottom: '0.6rem' }}>
                    {language === 'es'
                      ? 'Se eliminaron todos los datos locales de Visual TDA en este navegador.'
                      : 'All local Visual TDA data in this browser has been cleared.'}
                  </p>
                )}

                {!confirmClearStep ? (
                  <button
                    type="button"
                    className="btn btn-secondary portfolio-clear-data-btn"
                    onClick={() => {
                      setConfirmClearStep(true);
                      setClearDoneNotice(false);
                    }}
                  >
                    {language === 'es'
                      ? 'Borrar datos locales de este navegador'
                      : 'Clear local browser data'}
                  </button>
                ) : (
                  <div className="portfolio-btn-row" role="group" aria-label={language === 'es' ? 'Confirmar borrado' : 'Confirm deletion'}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setConfirmClearStep(false)}
                    >
                      {language === 'es' ? 'Cancelar' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      className="btn portfolio-confirm-clear-btn"
                      onClick={handleConfirmClearLocalData}
                      style={{
                        backgroundColor: 'var(--error, #dc2626)',
                        color: '#ffffff',
                        border: 'none'
                      }}
                    >
                      {language === 'es' ? 'Confirmar borrado definitivo' : 'Confirm permanent deletion'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
