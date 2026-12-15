import { test, expect } from '@playwright/test';
import {
  attachConsoleErrorTracker,
  expectZeroConsoleErrors,
  openExercise,
  selectCategory,
  selectPhase,
  unlockPhase3HonestSkip
} from './helpers/testHelpers';

test.describe('VTD-NAV-01: Persistent Hash Routing, Reload (F5), History & Deep Links', () => {
  test.beforeEach(async ({ page }) => {
    attachConsoleErrorTracker(page);
  });

  test.afterEach(async ({ page }) => {
    await expectZeroConsoleErrors(page);
  });

  test('N.1 opening category updates hash and survives F5 reload', async ({ page }) => {
    await page.goto('');
    await selectCategory(page, 'Greedy');

    await expect.poll(() => new URL(page.url()).hash).toBe('#/categoria/greedy');

    await page.reload();
    await expect(page.locator('.category-tab.active')).toContainText(/Greedy/i);
    await expect.poll(() => new URL(page.url()).hash).toBe('#/categoria/greedy');
  });

  test('N.2 opening exercise and switching phases updates URL and survives F5 reload in Discover, Solve, and Understand', async ({ page }) => {
    await page.goto('');
    await openExercise(page, 'knapsack-greedy');

    await expect.poll(() => new URL(page.url()).hash).toBe('#/ejercicio/knapsack-greedy/discover');

    // Reload on Discover phase
    await page.reload();
    await expect(page.locator('.exercise-title')).toContainText(/Mochila Fraccionaria|Fractional Knapsack/i);
    await expect(page.locator('.discover-view')).toBeVisible();

    // Switch to Solve phase and reload
    await selectPhase(page, 'solve');
    await expect.poll(() => new URL(page.url()).hash).toBe('#/ejercicio/knapsack-greedy/solve');
    await page.reload();
    await expect(page.locator('textarea.code-editor-input')).toBeVisible();

    // Unlock Understand via Honest Skip and reload
    await unlockPhase3HonestSkip(page);
    await expect.poll(() => new URL(page.url()).hash).toBe('#/ejercicio/knapsack-greedy/understand');
    await page.reload();
    await expect(page.locator('.understand-view')).toBeVisible();
  });

  test('N.3 browser Back and Forward buttons navigate between catalog, category, exercise, and phases', async ({ page }) => {
    await page.goto('');
    await selectCategory(page, 'Greedy');
    await expect.poll(() => new URL(page.url()).hash).toBe('#/categoria/greedy');

    await openExercise(page, 'interval-scheduling');
    await expect.poll(() => new URL(page.url()).hash).toBe('#/ejercicio/interval-scheduling/discover');

    await selectPhase(page, 'solve');
    await expect.poll(() => new URL(page.url()).hash).toBe('#/ejercicio/interval-scheduling/solve');

    // Go Back to Discover
    await page.goBack();
    await expect.poll(() => new URL(page.url()).hash).toBe('#/ejercicio/interval-scheduling/discover');
    await expect(page.locator('.discover-view')).toBeVisible();

    // Go Back to Category catalog
    await page.goBack();
    await expect.poll(() => new URL(page.url()).hash).toBe('#/categoria/greedy');
    await expect(page.locator('.category-tab.active')).toContainText(/Greedy/i);

    // Go Forward back to Discover then Solve
    await page.goForward();
    await expect.poll(() => new URL(page.url()).hash).toBe('#/ejercicio/interval-scheduling/discover');
    await page.goForward();
    await expect.poll(() => new URL(page.url()).hash).toBe('#/ejercicio/interval-scheduling/solve');
    await expect(page.locator('textarea.code-editor-input')).toBeVisible();
  });

  test('N.4 opening a direct shareable link opens the exact exercise and phase directly', async ({ page }) => {
    await page.goto('#/ejercicio/n-queens/solve');
    await expect(page.locator('.exercise-title')).toContainText(/N-Reinas|N-Queens/i);
    await expect(page.locator('textarea.code-editor-input')).toBeVisible();
  });

  test('N.5 opening a locked Understand direct link respects pedagogical friction modal', async ({ page }) => {
    await page.goto('#/ejercicio/merge-sort/understand');
    await expect(page.locator('.modal-overlay[role="dialog"]')).toBeVisible();
    await expect(page.locator('#phase-friction-title')).toBeVisible();
  });

  test('N.6 invalid exercise ID and unknown routes show clean fallback screen and return to catalog', async ({ page }) => {
    await page.goto('#/ejercicio/id-inexistente/solve');
    const notFound = page.locator('.route-not-found-card');
    await expect(notFound).toBeVisible();
    await expect(notFound).toContainText('id-inexistente');

    await notFound.locator('button').click();
    await expect.poll(() => new URL(page.url()).hash).toBe('#/');
    await expect(page.locator('.exercise-grid').first()).toBeVisible();

    await page.goto('#/seccion/desconocida');
    await expect(page.locator('.route-not-found-card')).toBeVisible();
  });
});
