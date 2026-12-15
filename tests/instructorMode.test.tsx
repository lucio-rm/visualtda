// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { App } from '../src/app/App';
import { INSTRUCTOR_SESSION_KEY, clearSessionUnlocks, resetInstructorSession } from '../src/utils/cryptoAuth';

// @ts-expect-error React act environment declaration for happy-dom
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Instructor Presentation Mode & Honest Skip Modal', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    resetInstructorSession();
    clearSessionUnlocks();
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('visual_tda_lang', 'es');
    window.location.hash = '';
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    document.body.innerHTML = '';
  });

  it('renders instructor mode toggle button in header', async () => {
    await act(async () => {
      root.render(<App />);
    });

    const toggleBtn = container.querySelector('.instructor-mode-toggle') as HTMLButtonElement;
    expect(toggleBtn).not.toBeNull();
    expect(toggleBtn.textContent).toContain('Modo Docente');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
  });

  it('opens presentation confirmation modal without password field and activates only in sessionStorage', async () => {
    await act(async () => {
      root.render(<App />);
    });

    const toggleBtn = container.querySelector('.instructor-mode-toggle') as HTMLButtonElement;

    // Click to open Instructor Mode confirmation modal
    await act(async () => {
      toggleBtn.click();
    });

    const modal = container.querySelector('.instructor-auth-card');
    expect(modal).not.toBeNull();
    expect(modal?.textContent).toContain('Modo Docente (Presentación)');
    expect(container.querySelector('#instructor-password-input')).toBeNull();

    const form = container.querySelector('.instructor-auth-form') as HTMLFormElement;
    expect(form).not.toBeNull();

    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    // Modal should close and instructor mode becomes active in sessionStorage only
    expect(container.querySelector('.instructor-auth-card')).toBeNull();
    expect(toggleBtn.classList.contains('active')).toBe(true);
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');
    expect(sessionStorage.getItem(INSTRUCTOR_SESSION_KEY)).toBe('active');
    expect(localStorage.getItem('visual_tda_instructor_mode')).toBeNull();
    expect(localStorage.getItem('visual_tda_instructor_auth_token')).toBeNull();

    // Click again to deactivate
    await act(async () => {
      toggleBtn.click();
    });

    expect(toggleBtn.classList.contains('active')).toBe(false);
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('false');
    expect(sessionStorage.getItem(INSTRUCTOR_SESSION_KEY)).toBeNull();
  });

  it('ignores unauthorized persistent localStorage flags on startup (shared PC safety)', async () => {
    localStorage.setItem('visual_tda_instructor_mode', 'true');
    localStorage.setItem('visual_tda_instructor_auth_token', 'forged_token');

    await act(async () => {
      root.render(<App />);
    });

    const toggleBtn = container.querySelector('.instructor-mode-toggle') as HTMLButtonElement;
    expect(toggleBtn.classList.contains('active')).toBe(false);
    expect(localStorage.getItem('visual_tda_instructor_mode')).toBeNull();
    expect(localStorage.getItem('visual_tda_instructor_auth_token')).toBeNull();
  });

  it('automatically unlocks Understand phase and displays banner when presentation mode is active in sessionStorage', async () => {
    sessionStorage.setItem(INSTRUCTOR_SESSION_KEY, 'active');

    await act(async () => {
      root.render(<App />);
    });

    const openBtn = container.querySelector('.exercise-card .btn-open-exercise') as HTMLButtonElement;
    await act(async () => {
      openBtn.click();
    });

    const banner = container.querySelector('.instructor-banner');
    expect(banner).not.toBeNull();
    expect(banner?.textContent).toContain('Modo Docente activo');

    const unlockedTag = container.querySelector('.phase-unlocked-tag');
    expect(unlockedTag).not.toBeNull();

    const phaseButtons = Array.from(container.querySelectorAll('.phase-button')) as HTMLButtonElement[];
    expect(phaseButtons.length).toBe(3);

    await act(async () => {
      phaseButtons[2].click();
    });

    const understandView = container.querySelector('.understand-view');
    expect(understandView).not.toBeNull();
    expect(container.textContent).toContain('Solución en Python');
  });

  it('displays honest pedagogical friction copy in the Solve phase skip modal', async () => {
    await act(async () => {
      root.render(<App />);
    });

    const openBtn = container.querySelector('.exercise-card .btn-open-exercise') as HTMLButtonElement;
    await act(async () => {
      openBtn.click();
    });

    const phaseButtons = Array.from(container.querySelectorAll('.phase-button')) as HTMLButtonElement[];
    await act(async () => {
      phaseButtons[1].click();
    });

    const skipBtn = container.querySelector('.skip-solution-card .btn-secondary') as HTMLButtonElement;
    expect(skipBtn).not.toBeNull();

    await act(async () => {
      skipBtn.click();
    });

    const modal = container.querySelector('.modal-card');
    expect(modal).not.toBeNull();
    expect(modal?.textContent).toContain('¿Revelar la solución explicada?');
    expect(modal?.textContent).toContain('sin penalización');
    expect(modal?.textContent).toContain('retención y comprensión profunda');
  });

  it('intercepts direct click on Understand phase in PhaseSwitcher when locked and displays friction modal', async () => {
    await act(async () => {
      root.render(<App />);
    });

    const openBtn = container.querySelector('.exercise-card .btn-open-exercise') as HTMLButtonElement;
    await act(async () => {
      openBtn.click();
    });

    const phaseButtons = Array.from(container.querySelectorAll('.phase-button')) as HTMLButtonElement[];
    expect(phaseButtons.length).toBe(3);

    const lockedTag = container.querySelector('.phase-locked-tag');
    expect(lockedTag).not.toBeNull();

    await act(async () => {
      phaseButtons[2].click();
    });

    expect(container.querySelector('.understand-view')).toBeNull();

    const modal = container.querySelector('.modal-card');
    expect(modal).not.toBeNull();
    expect(modal?.textContent).toContain('¿Revelar la solución explicada?');

    const confirmBtn = container.querySelector('.modal-actions .btn-primary') as HTMLButtonElement;
    expect(confirmBtn).not.toBeNull();

    await act(async () => {
      confirmBtn.click();
    });

    expect(container.querySelector('.understand-view')).not.toBeNull();
    expect(container.textContent).toContain('Solución en Python');
  });

  it('blocks solution if component flags are forced without pedagogical unlock or instructor session', async () => {
    const { registry } = await import('../src/engine/registry');
    const testExercise = registry.getExercise('road-antennas-greedy')!;

    const { UnderstandView } = await import('../src/components/UnderstandView');
    const { LanguageProvider } = await import('../src/i18n/LanguageContext');
    const { InstructorModeProvider } = await import('../src/context/InstructorModeContext');

    await act(async () => {
      root.render(
        <LanguageProvider>
          <InstructorModeProvider>
            <UnderstandView
              exercise={testExercise}
              canonicalPython="def solve(): # CANONICAL_SECRET_CODE"
              pseudocode="Algoritmo Greedy"
              correctnessExplanation="Demostración"
              timeComplexity="O(N)"
              spaceComplexity="O(1)"
              solutionUnlocked={true}
            />
          </InstructorModeProvider>
        </LanguageProvider>
      );
    });

    const gateCard = container.querySelector('.solution-tamper-card');
    expect(gateCard).not.toBeNull();
    expect(gateCard?.textContent).toContain('Vista de Solución No Habilitada');
    expect(container.textContent).not.toContain('CANONICAL_SECRET_CODE');
  });
});
