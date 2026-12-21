// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { Footer } from '../src/components/Footer';
import { FeedbackModal, normalizeFormSubmitEndpoint } from '../src/components/FeedbackModal';
import { RoadAntennasPlayground } from '../src/components/visualizers/RoadAntennasPlayground';
import { LanguageProvider } from '../src/i18n/LanguageContext';

// @ts-expect-error React act environment declaration for happy-dom
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const TEST_ENDPOINT = 'https://formsubmit.co/ajax/test-opaque-hash';

function setInputValue(el: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const proto = el instanceof HTMLTextAreaElement ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Footer, FeedbackModal Privacy & Road Antennas Baseline', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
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
    vi.restoreAllMocks();
  });

  describe('Footer component & Sovereign Institutional Attribution', () => {
    it('renders sovereign institutional branding and repository link without personal author credit', async () => {
      await act(async () => {
        root.render(
          <LanguageProvider>
            <Footer />
          </LanguageProvider>
        );
      });

      const authorText = container.querySelector('.footer-institutional-text');
      expect(authorText).not.toBeNull();
      expect(authorText?.textContent).toBe(
        'Visual TDA — Plataforma Universitaria para la Enseñanza de Teoría de Algoritmos'
      );

      const ghLink = container.querySelector('.footer-gh-link') as HTMLAnchorElement;
      expect(ghLink).not.toBeNull();
      expect(ghLink.href).toBe('https://github.com/lucio-rm/visualtda');
      expect(ghLink.getAttribute('aria-label')).toBe('Repositorio del Proyecto — Visual TDA');
      expect(ghLink.getAttribute('title')).toBe('Repositorio del Proyecto');
      expect(ghLink.textContent?.trim()).toBe('');
      expect(ghLink.querySelector('svg')).not.toBeNull();

      const footerHtml = container.querySelector('footer')?.innerHTML || '';
      expect(footerHtml.includes('Lucio Romero')).toBe(false);
      expect(footerHtml.includes('Buchwald')).toBe(false);
      expect(footerHtml.includes('Genender')).toBe(false);
    });

    it('renders sovereign institutional branding in English when language is en', async () => {
      localStorage.setItem('visual_tda_lang', 'en');
      await act(async () => {
        root.render(
          <LanguageProvider>
            <Footer />
          </LanguageProvider>
        );
      });

      const authorText = container.querySelector('.footer-institutional-text');
      expect(authorText).not.toBeNull();
      expect(authorText?.textContent).toBe(
        'Visual TDA — University Platform for Theory of Algorithms Education'
      );

      const ghLink = container.querySelector('.footer-gh-link') as HTMLAnchorElement;
      expect(ghLink.getAttribute('aria-label')).toBe('Project Repository — Visual TDA');
      expect(ghLink.getAttribute('title')).toBe('Project Repository');
    });
  });

  describe('FeedbackModal component & Privacy / Reliability', () => {
    it('renders privacy notice, honeypot field, and contains zero personal emails in DOM', async () => {
      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const bodyHtml = document.body.innerHTML;
      expect(bodyHtml).not.toMatch(/@gmail\.com|@fi\.uba\.ar/i);

      const privacyNotice = container.querySelector('.feedback-privacy-notice');
      expect(privacyNotice).not.toBeNull();
      expect(privacyNotice?.textContent).toContain('FormSubmit');

      const honey = container.querySelector('input[name="_honey"]') as HTMLInputElement;
      expect(honey).not.toBeNull();
      expect(honey.getAttribute('aria-hidden')).toBe('true');
    });

    it('shows honest pending-activation notice when no VITE_FORMSUBMIT_HASH is configured and never calls fetch', async () => {
      const mockFetch = vi.fn();
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
          />
        );
      });

      const notice = container.querySelector('.feedback-unconfigured-notice');
      expect(notice).not.toBeNull();
      expect(notice?.textContent).toContain('GitHub Issues');

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        anonCheckbox.click();
        setInputValue(msgInput, 'Mensaje de prueba antes de activación');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(mockFetch).not.toHaveBeenCalled();
      expect(container.textContent).toContain('pendiente de activar FormSubmit');
      expect(msgInput.value).toBe('Mensaje de prueba antes de activación');
    });

    it('toggles anonymous submission, disabling and clearing email input', async () => {
      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const emailInput = container.querySelector('#fb-email') as HTMLInputElement;

      expect(anonCheckbox.checked).toBe(false);
      expect(emailInput.required).toBe(true);
      expect(emailInput.disabled).toBe(false);

      await act(async () => {
        anonCheckbox.click();
      });

      expect(anonCheckbox.checked).toBe(true);
      expect(emailInput.disabled).toBe(true);
      expect(emailInput.required).toBe(false);
    });

    it('submits anonymous feedback without sending a fake email address and shows success state', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: 'true' })
      });
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            currentExerciseId="road-antennas-greedy"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        anonCheckbox.click();
        setInputValue(msgInput, 'Excelente plataforma!');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const [calledUrl, calledInit] = mockFetch.mock.calls[0];
      expect(calledUrl).toBe(TEST_ENDPOINT);
      const body = JSON.parse(calledInit.body);
      expect(body.message).toBe('Excelente plataforma!');
      expect(body.exercise).toBe('road-antennas-greedy');
      expect(body.email).toBeUndefined();
      expect(body._honey).toBe('');

      expect(container.textContent).toContain('¡Mensaje recibido con éxito!');
    });

    it('submits feedback with explicit user email when anonymous is unchecked', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true })
      });
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const emailInput = container.querySelector('#fb-email') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        setInputValue(emailInput, 'estudiante@ejemplo.edu');
        setInputValue(msgInput, 'Reporte con correo de contacto válido.');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const body = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(body.email).toBe('estudiante@ejemplo.edu');
      expect(body.name).toBe('estudiante');
    });

    it('blocks submission silently without calling fetch when honeypot field is filled', async () => {
      const mockFetch = vi.fn();
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const honeyInput = container.querySelector('#fb-honey') as HTMLInputElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        anonCheckbox.click();
        setInputValue(msgInput, 'Mensaje automatizado de bot');
        setInputValue(honeyInput, 'http://spam-bot.invalid');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('validates message length: rejects less than 3 characters without calling fetch', async () => {
      const mockFetch = vi.fn();
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        anonCheckbox.click();
        setInputValue(msgInput, 'Ok');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(mockFetch).not.toHaveBeenCalled();
      expect(container.textContent).toContain('El mensaje debe contener al menos 3 caracteres.');
    });

    it('validates non-anonymous email format with regex check', async () => {
      const mockFetch = vi.fn();
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const emailInput = container.querySelector('#fb-email') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        setInputValue(emailInput, 'correo-invalido-sin-arroba');
        setInputValue(msgInput, 'Reporte con email incorrecto');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(mockFetch).not.toHaveBeenCalled();
      expect(container.textContent).toContain('Por favor, ingresá una dirección de correo electrónico válida.');
    });

    it('handles HTTP error (500), preserves message content, and does NOT silently write clipboard', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Internal Server Error' })
      });
      globalThis.fetch = mockFetch;
      const clipboardWriteSpy = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: clipboardWriteSpy }
      });

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        anonCheckbox.click();
        setInputValue(msgInput, 'Mensaje que fallará en el servidor');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(container.textContent).not.toContain('¡Mensaje recibido con éxito!');
      expect(container.textContent).toContain('Inconveniente en la entrega');
      expect(container.textContent).toContain('HTTP 500');
      expect(container.textContent).toContain('Reintentar Envío');
      // Message preserved inside textarea
      expect(msgInput.value).toBe('Mensaje que fallará en el servidor');
      // No silent automatic clipboard overwrite
      expect(clipboardWriteSpy).not.toHaveBeenCalled();
    });

    it('rejects invalid JSON responses instead of assuming success', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError('Unexpected token < in JSON');
        }
      });
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        anonCheckbox.click();
        setInputValue(msgInput, 'Prueba con respuesta JSON corrupta');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(container.textContent).not.toContain('¡Mensaje recibido con éxito!');
      expect(container.textContent).toContain('Respuesta inválida del servicio externo');
      expect(msgInput.value).toBe('Prueba con respuesta JSON corrupta');
    });

    it('rejects HTTP 200 payload with success="false" (e.g. needs activation)', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: 'false', message: 'Form needs activation' })
      });
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="es"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        anonCheckbox.click();
        setInputValue(msgInput, 'Prueba de rechazo explícito');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(container.textContent).not.toContain('¡Mensaje recibido con éxito!');
      expect(container.textContent).toContain('Form needs activation');
    });

    it('handles network failure (fetch throws) and sets error state gracefully while preserving text', async () => {
      const mockFetch = vi.fn().mockRejectedValue(new Error('Network connection failed'));
      globalThis.fetch = mockFetch;

      await act(async () => {
        root.render(
          <FeedbackModal
            isOpen={true}
            onClose={() => {}}
            language="en"
            endpointOverride={TEST_ENDPOINT}
          />
        );
      });

      const anonCheckbox = container.querySelector('#fb-anon') as HTMLInputElement;
      const msgInput = container.querySelector('#fb-msg') as HTMLTextAreaElement;
      const form = container.querySelector('form') as HTMLFormElement;

      await act(async () => {
        anonCheckbox.click();
        setInputValue(msgInput, 'Testing offline network behavior');
      });

      await act(async () => {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      });

      expect(container.textContent).not.toContain('Feedback received successfully!');
      expect(container.textContent).toContain('Delivery problem');
      expect(container.textContent).toContain('Network connection failed');
      expect(container.textContent).toContain('Retry Sending');
      expect(msgInput.value).toBe('Testing offline network behavior');
    });

    it('normalizes opaque FormSubmit hash and full FormSubmit URLs while rejecting raw emails or foreign hosts', () => {
      expect(normalizeFormSubmitEndpoint('a1b2c3d4e5f6')).toBe(
        'https://formsubmit.co/ajax/a1b2c3d4e5f6'
      );
      expect(normalizeFormSubmitEndpoint('https://formsubmit.co/a1b2c3d4e5f6')).toBe(
        'https://formsubmit.co/ajax/a1b2c3d4e5f6'
      );
      expect(normalizeFormSubmitEndpoint('https://formsubmit.co/ajax/a1b2c3d4e5f6/')).toBe(
        'https://formsubmit.co/ajax/a1b2c3d4e5f6'
      );
      expect(normalizeFormSubmitEndpoint('user@example.com')).toBeNull();
      expect(normalizeFormSubmitEndpoint('https://formsubmit.co/user@example.com')).toBeNull();
      expect(normalizeFormSubmitEndpoint('https://evil.example/ajax/a1b2c3')).toBeNull();
      expect(normalizeFormSubmitEndpoint('   ')).toBeNull();
    });
  });

  describe('RoadAntennasPlayground subtle baseline', () => {
    it('renders subtle baseline and does NOT overlay full-block green rectangles', async () => {
      await act(async () => {
        root.render(
          <LanguageProvider>
            <RoadAntennasPlayground />
          </LanguageProvider>
        );
      });

      const baseline = container.querySelector('.canonical-optimal-baseline');
      expect(baseline).toBeNull();

      const largeRects = Array.from(container.querySelectorAll('rect')).filter(
        (r) => r.getAttribute('height') === '60' && r.getAttribute('stroke') === 'var(--success)'
      );
      expect(largeRects.length).toBe(0);
    });
  });
});
