import { describe, it, expect } from 'vitest';
import { parseHashRoute, buildHashRoute } from '../src/utils/hashRouter';

const VALID_CATEGORIES = new Set(['greedy', 'dyc', 'dp', 'backtracking']);
const VALID_EXERCISES = new Set(['n-queens', 'knapsack-greedy', 'merge-sort', 'knapsack-dp']);

describe('Hash Router (parseHashRoute & buildHashRoute)', () => {
  it('resolves empty, #, and #/ hashes to root catalog', () => {
    expect(parseHashRoute('', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({ view: 'catalog', categoryId: null });
    expect(parseHashRoute('#', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({ view: 'catalog', categoryId: null });
    expect(parseHashRoute('#/', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({ view: 'catalog', categoryId: null });
  });

  it('parses valid category routes and rejects invalid category IDs', () => {
    expect(parseHashRoute('#/categoria/greedy', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'catalog',
      categoryId: 'greedy'
    });
    expect(parseHashRoute('#/categoria/greedy/', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'catalog',
      categoryId: 'greedy'
    });
    expect(parseHashRoute('#/categoria/inexistente', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'not-found',
      rawHash: '#/categoria/inexistente'
    });
  });

  it('parses valid exercise routes with default discover phase and explicit phases', () => {
    expect(parseHashRoute('#/ejercicio/n-queens', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'exercise',
      exerciseId: 'n-queens',
      phase: 'discover'
    });
    expect(parseHashRoute('#/ejercicio/knapsack-greedy/solve', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'exercise',
      exerciseId: 'knapsack-greedy',
      phase: 'solve'
    });
    expect(parseHashRoute('#/ejercicio/merge-sort/understand', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'exercise',
      exerciseId: 'merge-sort',
      phase: 'understand'
    });
  });

  it('returns not-found fallback for invalid exercise IDs, invalid phases, malformed percent-encoding, and unknown routes', () => {
    expect(parseHashRoute('#/ejercicio/no-existe/discover', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'not-found',
      rawHash: '#/ejercicio/no-existe/discover'
    });
    expect(parseHashRoute('#/ejercicio/n-queens/hacked-phase', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'not-found',
      rawHash: '#/ejercicio/n-queens/hacked-phase'
    });
    expect(parseHashRoute('#/ruta/desconocida', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'not-found',
      rawHash: '#/ruta/desconocida'
    });
    expect(parseHashRoute('#/ejercicio/%E0%A4%A', VALID_CATEGORIES, VALID_EXERCISES)).toEqual({
      view: 'not-found',
      rawHash: '#/ejercicio/%E0%A4%A'
    });
  });

  it('serializes routes into canonical hashes', () => {
    expect(buildHashRoute({ view: 'catalog', categoryId: null })).toBe('#/');
    expect(buildHashRoute({ view: 'catalog', categoryId: 'greedy' })).toBe('#/categoria/greedy');
    expect(buildHashRoute({ view: 'exercise', exerciseId: 'n-queens', phase: 'solve' })).toBe(
      '#/ejercicio/n-queens/solve'
    );
  });
});
