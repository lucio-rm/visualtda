import { test, expect } from '@playwright/test';

test.describe('Runtime Security: Pyodide Web Worker under Strict CSP & Shared-PC Cleanup', () => {
  test('R.1 Pyodide Web Worker initializes and evaluates Python code without CSP violations', async ({ page }) => {
    test.setTimeout(60000);
    const cspViolations: string[] = [];
    const consoleErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => {
        (window as unknown as { __vtdaCspErrors?: string[] }).__vtdaCspErrors =
          (window as unknown as { __vtdaCspErrors?: string[] }).__vtdaCspErrors || [];
        (window as unknown as { __vtdaCspErrors: string[] }).__vtdaCspErrors.push(
          `${e.violatedDirective}: ${e.blockedURI}`
        );
      });
    });

    await page.goto('#/ejercicio/knapsack-greedy/solve');
    const editor = page.locator('textarea.code-editor-input');
    await expect(editor).toBeVisible();

    const validPython = [
      'def mochila_fraccionaria(items, capacidad):',
      '    ordenados = sorted(items, key=lambda x: x["valor"] / x["peso"], reverse=True)',
      '    total = 0.0',
      '    restante = capacidad',
      '    asignaciones = []',
      '    for it in ordenados:',
      '        if restante <= 0:',
      '            break',
      '        frac = min(1.0, restante / it["peso"])',
      '        total += frac * it["valor"]',
      '        restante -= frac * it["peso"]',
      '        asignaciones.append([it, frac])',
      '    return [total, asignaciones]'
    ].join('\n');

    await editor.fill(validPython);

    const pyBtn = page.locator('button.btn-pyodide');
    await expect(pyBtn).toBeVisible();
    await pyBtn.click();

    const feedbackCard = page.locator('.test-feedback-card');
    await expect(feedbackCard).toBeVisible({ timeout: 45000 });
    await expect(feedbackCard).toHaveClass(/passed/, { timeout: 45000 });
    await expect(page.locator('.test-meta-badge')).toContainText('Python Web Worker');

    const recordedCsp = await page.evaluate(
      () => (window as unknown as { __vtdaCspErrors?: string[] }).__vtdaCspErrors || []
    );
    cspViolations.push(...recordedCsp);
    expect(cspViolations).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('R.2 PortfolioModal two-step shared-PC cleanup erases Visual TDA storage keys', async ({ page }) => {
    await page.goto('#/');
    await page.evaluate(() => {
      localStorage.setItem('visual_tda_lang', 'en');
      localStorage.setItem('visual_tda_completed_exercises', JSON.stringify(['n-queens']));
      sessionStorage.setItem('visual_tda_code_n-queens', 'def f(): pass');
    });
    await page.reload();

    await page.locator('button.portfolio-toggle-btn').click();
    const exportTab = page.locator('.portfolio-tab-btn').filter({ hasText: /Export Work|Exportar Trabajo/i });
    await exportTab.click();

    await page.locator('button.portfolio-clear-data-btn').click();
    await page.locator('button.portfolio-confirm-clear-btn').click();

    const state = await page.evaluate(() => ({
      lang: localStorage.getItem('visual_tda_lang'),
      completed: localStorage.getItem('visual_tda_completed_exercises'),
      code: sessionStorage.getItem('visual_tda_code_n-queens')
    }));
    expect(state.lang).toBeNull();
    expect(state.completed).toBeNull();
    expect(state.code).toBeNull();
  });
});
