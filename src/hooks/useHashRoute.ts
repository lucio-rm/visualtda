import { useState, useEffect, useCallback, useMemo } from 'react';
import { registry } from '../engine/registry';
import { ExercisePhase } from '../types';
import { AppRoute, buildHashRoute, parseHashRoute } from '../utils/hashRouter';

function getCurrentHash(): string {
  return typeof window !== 'undefined' ? window.location.hash : '';
}

export function useHashRoute() {
  const validCategoryIds = useMemo(
    () => new Set(registry.getCategories().map((c) => c.id)),
    []
  );
  const validExerciseIds = useMemo(
    () => new Set(registry.getExercises().map((e) => e.id)),
    []
  );

  const [route, setRoute] = useState<AppRoute>(() =>
    parseHashRoute(getCurrentHash(), validCategoryIds, validExerciseIds)
  );

  useEffect(() => {
    const syncFromHash = () => {
      setRoute(parseHashRoute(getCurrentHash(), validCategoryIds, validExerciseIds));
    };

    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, [validCategoryIds, validExerciseIds]);

  const navigate = useCallback(
    (target: Exclude<AppRoute, { view: 'not-found' }>, options?: { replace?: boolean }) => {
      const targetHash = buildHashRoute(target);
      if (typeof window === 'undefined') {
        setRoute(target);
        return;
      }

      if (options?.replace) {
        if (window.location.hash !== targetHash) {
          window.history.replaceState(null, '', targetHash);
        }
        setRoute(target);
        return;
      }

      if (window.location.hash === targetHash) {
        setRoute(target);
        return;
      }

      window.location.hash = targetHash;
      setRoute(target);
    },
    []
  );

  const navigateToCatalog = useCallback(() => {
    navigate({ view: 'catalog', categoryId: null });
  }, [navigate]);

  const navigateToCategory = useCallback(
    (categoryId: string | null) => {
      navigate({ view: 'catalog', categoryId });
    },
    [navigate]
  );

  const navigateToExercise = useCallback(
    (exerciseId: string, phase: ExercisePhase = 'discover', options?: { replace?: boolean }) => {
      navigate({ view: 'exercise', exerciseId, phase }, options);
    },
    [navigate]
  );

  return {
    route,
    navigateToCatalog,
    navigateToCategory,
    navigateToExercise
  };
}
