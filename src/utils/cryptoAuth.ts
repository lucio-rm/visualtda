/**
 * Pedagogical Session Authorization Utilities for Visual TDA
 *
 * Notice on Architecture:
 * Visual TDA is a pure client-side static application with no backend server.
 * Therefore, "Instructor Mode" is strictly a convenience presentation mode for
 * faculty demonstrations — NOT cryptographic authentication.
 *
 * No secrets, hardcoded passwords, or deterministic auth tokens are stored
 * in the client bundle, and persistent localStorage flags cannot enable
 * instructor presentation mode across sessions.
 */

export const INSTRUCTOR_SESSION_KEY = 'visual_tda_instructor_presentation_session';
export const SESSION_UNLOCKED_KEY = 'visual_tda_session_unlocked_exercises';

let instructorSessionActive = false;
const legitimateExercisePasses = new Set<string>();
const honestSkipPasses = new Set<string>();

function readSessionUnlockedSet(): string[] {
  try {
    if (typeof sessionStorage === 'undefined') return [];
    const raw = sessionStorage.getItem(SESSION_UNLOCKED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function persistSessionUnlock(exerciseId: string): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    const current = new Set(readSessionUnlockedSet());
    current.add(exerciseId);
    sessionStorage.setItem(SESSION_UNLOCKED_KEY, JSON.stringify(Array.from(current)));
  } catch {
    // sessionStorage might be unavailable
  }
}

/**
 * Activates ephemeral Instructor Presentation Mode for the current browser tab session.
 */
export function activateInstructorSession(): void {
  instructorSessionActive = true;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(INSTRUCTOR_SESSION_KEY, 'active');
    }
  } catch {
    // sessionStorage might be unavailable
  }
}

/**
 * Deactivates Instructor Presentation Mode and clears ephemeral session markers
 * as well as any legacy localStorage keys from earlier versions.
 */
export function resetInstructorSession(): void {
  instructorSessionActive = false;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(INSTRUCTOR_SESSION_KEY);
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('visual_tda_instructor_mode');
      localStorage.removeItem('visual_tda_instructor_auth_token');
      localStorage.removeItem('visual_tda_session_ik');
    }
  } catch {
    // Storage might be unavailable
  }
}

/**
 * Checks whether Instructor Presentation Mode is active in the current tab session.
 * Intentionally ignores localStorage to avoid cross-session persistence on shared lab PCs.
 */
export function verifyInstructorAccess(): boolean {
  if (instructorSessionActive) {
    return true;
  }
  try {
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(INSTRUCTOR_SESSION_KEY) === 'active') {
      instructorSessionActive = true;
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Registers an exercise as legitimately passed via automated test evaluation.
 */
export function recordLegitimateExercisePass(exerciseId: string): void {
  legitimateExercisePasses.add(exerciseId);
  persistSessionUnlock(exerciseId);
}

/**
 * Registers an exercise as voluntarily revealed via the pedagogical Honest Skip confirmation.
 */
export function recordHonestSkipPass(exerciseId: string): void {
  honestSkipPasses.add(exerciseId);
  persistSessionUnlock(exerciseId);
}

/**
 * Checks if an exercise was unlocked via test pass or Honest Skip during this tab session.
 */
export function hasSessionExerciseUnlock(exerciseId: string): boolean {
  if (legitimateExercisePasses.has(exerciseId) || honestSkipPasses.has(exerciseId)) {
    return true;
  }
  return readSessionUnlockedSet().includes(exerciseId);
}

/**
 * Clears all ephemeral pedagogical unlocks (useful for shared-computer cleanup).
 */
export function clearSessionUnlocks(): void {
  legitimateExercisePasses.clear();
  honestSkipPasses.clear();
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(SESSION_UNLOCKED_KEY);
    }
  } catch {
    // ignore
  }
}

/**
 * Pedagogical Gate Verification:
 * Ensures Understand view canonical code tabs only unlock through genuine
 * pedagogical progression (passing tests or Honest Skip) or active Instructor
 * Presentation Mode — rather than unverified component prop overrides.
 */
export function isExerciseSolutionAuthorized(
  exerciseId: string,
  isInstructorModeFlag?: boolean,
  solutionUnlockedFlag?: boolean
): { authorized: boolean; isTampered: boolean } {
  // 1. Active Instructor Presentation Mode in current session
  if (verifyInstructorAccess()) {
    return { authorized: true, isTampered: false };
  }

  // 2. Legitimate test execution pass or Honest Skip confirmation in this session
  if (hasSessionExerciseUnlock(exerciseId)) {
    return { authorized: true, isTampered: false };
  }

  // 3. Guard against unverified component flag overrides without pedagogical session state
  if (isInstructorModeFlag || solutionUnlockedFlag) {
    return { authorized: false, isTampered: true };
  }

  // 4. Standard locked state
  return { authorized: false, isTampered: false };
}
