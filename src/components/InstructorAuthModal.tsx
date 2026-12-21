import React, { useEffect } from 'react';
import { useInstructorMode } from '../context/InstructorModeContext';
import { useLanguage } from '../i18n/LanguageContext';
import './InstructorAuthModal.css';

export const InstructorAuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, activateInstructorMode } = useInstructorMode();
  const { t, dict, language } = useLanguage();

  useEffect(() => {
    if (!isAuthModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    activateInstructorMode();
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="instructor-auth-title"
      onClick={closeAuthModal}
    >
      <div className="modal-card instructor-auth-card" onClick={(e) => e.stopPropagation()}>
        <div className="instructor-auth-header">
          <div className="instructor-auth-icon-wrap" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <div>
            <h4 id="instructor-auth-title">{t(dict.instructorAuthTitle)}</h4>
            <p className="instructor-auth-subtitle">{t(dict.instructorAuthSubtitle)}</p>
          </div>
        </div>

        <form onSubmit={handleConfirm} className="instructor-auth-form">
          <div
            className="instructor-demo-notice"
            style={{
              padding: '0.75rem 0.9rem',
              backgroundColor: 'var(--canvas-bg)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.84rem',
              lineHeight: 1.5,
              color: 'var(--text-muted)'
            }}
          >
            {language === 'es'
              ? 'Modo de presentación de cátedra para esta pestaña: habilita el acceso inmediato a trazas, pseudocódigo y soluciones de referencia durante clases o demostraciones. No requiere credenciales ni persiste al cerrar la pestaña, evitando quedar activo en equipos compartidos y preservando el progreso guardado.'
              : 'Classroom presentation mode for this tab: unlocks immediate access to traces, pseudocode, and reference solutions during lectures or demos. Requires no credentials and clears automatically when the tab closes, keeping shared lab machines clean and saved progress intact.'}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={closeAuthModal}
            >
              {t(dict.instructorAuthCancel)}
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {t(dict.instructorAuthSubmit)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
