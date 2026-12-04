import { ExercisePhase } from '../types';

export type AppRoute =
  | { view: 'catalog'; categoryId: string | null }
  | { view: 'exercise'; exerciseId: string; phase: ExercisePhase }
  | { view: 'not-found'; rawHash: string };

const VALID_PHASES: ReadonlySet<string> = new Set<ExercisePhase>(['discover', 'solve', 'understand']);

function safeDecode(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

/**
 * Parses window.location.hash into a strongly typed route state.
 * Compatible with root (/) and subpath deployments (/visualtda/).
 */
export function parseHashRoute(
  hash: string,
  validCategoryIds: ReadonlySet<string>,
  validExerciseIds: ReadonlySet<string>
): AppRoute {
  const cleaned = (hash || '').replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/') {
    return { view: 'catalog', categoryId: null };
  }

  const normalized = cleaned.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!normalized) {
    return { view: 'catalog', categoryId: null };
  }

  const rawSegments = normalized.split('/');
  const segments = rawSegments.map(safeDecode);
  if (segments.some((s) => s === null || s === '')) {
    return { view: 'not-found', rawHash: hash };
  }

  const [section, id, phaseSeg, ...extra] = segments as string[];
  if (extra.length > 0) {
    return { view: 'not-found', rawHash: hash };
  }

  if (section === 'categoria') {
    if (!id || phaseSeg !== undefined || !validCategoryIds.has(id)) {
      return { view: 'not-found', rawHash: hash };
    }
    return { view: 'catalog', categoryId: id };
  }

  if (section === 'ejercicio') {
    if (!id || !validExerciseIds.has(id)) {
      return { view: 'not-found', rawHash: hash };
    }
    if (phaseSeg === undefined) {
      return { view: 'exercise', exerciseId: id, phase: 'discover' };
    }
    if (!VALID_PHASES.has(phaseSeg)) {
      return { view: 'not-found', rawHash: hash };
    }
    return { view: 'exercise', exerciseId: id, phase: phaseSeg as ExercisePhase };
  }

  return { view: 'not-found', rawHash: hash };
}

/**
 * Serializes a valid AppRoute back into a canonical hash string (#/...).
 */
export function buildHashRoute(route: Exclude<AppRoute, { view: 'not-found' }>): string {
  if (route.view === 'catalog') {
    if (!route.categoryId) {
      return '#/';
    }
    return `#/categoria/${encodeURIComponent(route.categoryId)}`;
  }
  return `#/ejercicio/${encodeURIComponent(route.exerciseId)}/${route.phase}`;
}
