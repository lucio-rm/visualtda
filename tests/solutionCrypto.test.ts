import { describe, it, expect, beforeEach } from 'vitest';
import {
  getCanonicalSolution,
  getOrDecryptSolution,
  cacheDecryptedSolution,
  getDecryptedSolutionSync,
  clearDecryptedCache
} from '../src/utils/solutionCrypto';
import {
  activateInstructorSession,
  resetInstructorSession,
  recordLegitimateExercisePass,
  recordHonestSkipPass,
  clearSessionUnlocks
} from '../src/utils/cryptoAuth';
import { CANONICAL_SOLUTIONS } from '../src/engine/canonicalSolutions';

describe('Canonical Solution Pedagogical Gating & Lazy Loading', () => {
  beforeEach(() => {
    clearDecryptedCache();
    resetInstructorSession();
    clearSessionUnlocks();
  });

  it('contains canonical Python implementations for all 37 exercises plus aliases', () => {
    const keys = Object.keys(CANONICAL_SOLUTIONS);
    expect(keys.length).toBeGreaterThanOrEqual(37);
    expect(keys).toContain('n-queens');
    expect(keys).toContain('knapsack-dp');
    expect(keys).toContain('sudoku-backtracking');
    expect(keys).toContain('tsp-branch-and-bound');
    expect(keys).toContain('linear-programming-formulation');

    for (const key of keys) {
      expect(typeof CANONICAL_SOLUTIONS[key]).toBe('string');
      expect(CANONICAL_SOLUTIONS[key].trim().length).toBeGreaterThan(20);
    }
  });

  it('returns null when neither instructor session nor pedagogical pass is registered', async () => {
    const locked = await getCanonicalSolution('knapsack-dp');
    expect(locked).toBeNull();
  });

  it('retrieves canonical Python solution when Instructor Presentation Mode is active', async () => {
    activateInstructorSession();
    const solution = await getCanonicalSolution('n-queens');
    expect(solution).not.toBeNull();
    expect(solution).toContain('def solve_n_queens');
    expect(solution).toContain('resolver_n_reinas = solve_n_queens');
  });

  it('retrieves canonical Python solution after legitimate test pass or honest skip', async () => {
    recordLegitimateExercisePass('sudoku-backtracking');
    const fromTest = await getOrDecryptSolution('sudoku-backtracking');
    expect(fromTest).not.toBeNull();
    expect(fromTest).toContain('def solve_sudoku');

    recordHonestSkipPass('merge-sort');
    const fromSkip = await getCanonicalSolution('merge-sort');
    expect(fromSkip).not.toBeNull();
    expect(fromSkip).toContain('def merge_sort');
  });

  it('caches solutions strictly in memory and clears cleanly on reset', () => {
    cacheDecryptedSolution('dummy-exercise', 'print("cached")');
    expect(getDecryptedSolutionSync('dummy-exercise')).toBe('print("cached")');

    clearDecryptedCache();
    expect(getDecryptedSolutionSync('dummy-exercise')).toBeNull();
  });
});
