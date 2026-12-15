/**
 * Canonical Solution Lazy-Loading Utilities for Visual TDA
 *
 * Security & Pedagogical Note:
 * Canonical Python solutions are split into a separate on-demand chunk
 * (src/engine/canonicalSolutions.ts) so they are not loaded eagerly during
 * normal Discover/Solve exploration. Because Visual TDA is a public static SPA
 * without a backend server, this gating is strictly pedagogical rather than
 * cryptographic DRM.
 */

import { isExerciseSolutionAuthorized } from './cryptoAuth';

// In-memory runtime cache of loaded canonical solutions
const inMemorySolutionCache = new Map<string, string>();

/**
 * Dynamically retrieves the canonical Python solution for an exercise
 * if the current session has pedagogical authorization (test pass, honest skip,
 * or Instructor Presentation Mode).
 */
export async function getCanonicalSolution(exerciseId: string): Promise<string | null> {
  const auth = isExerciseSolutionAuthorized(exerciseId);
  if (!auth.authorized) return null;

  const cached = getDecryptedSolutionSync(exerciseId);
  if (cached) return cached;

  try {
    const { CANONICAL_SOLUTIONS } = await import('../engine/canonicalSolutions');
    const code = CANONICAL_SOLUTIONS[exerciseId] || null;
    if (code) {
      inMemorySolutionCache.set(exerciseId, code);
    }
    return code;
  } catch {
    return null;
  }
}

/**
 * Backward-compatible alias for getCanonicalSolution.
 */
export const getOrDecryptSolution = getCanonicalSolution;

/**
 * Returns synchronously cached canonical solution if present in memory.
 */
export function getDecryptedSolutionSync(exerciseId: string): string | null {
  return inMemorySolutionCache.get(exerciseId) || null;
}

/**
 * Explicitly caches a canonical solution in memory (used by UI and tests).
 */
export function cacheDecryptedSolution(exerciseId: string, code: string): void {
  inMemorySolutionCache.set(exerciseId, code);
}

/**
 * Clears in-memory canonical solution cache on deactivation or shared-PC cleanup.
 */
export function clearDecryptedCache(): void {
  inMemorySolutionCache.clear();
}
