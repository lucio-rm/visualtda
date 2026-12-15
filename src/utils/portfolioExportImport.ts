/**
 * Offline Academic Portfolio Export, Validated Import & Shared-PC Cleanup Engine
 *
 * Enables 100% private, serverless backup and restoration of student solutions,
 * progress records, and attempts across machines, plus explicit user-triggered cleanup.
 */

import { ExerciseProgressRecord, ExerciseProgressState } from '../context/StudentProgressContext';
import { StudentAttemptRecord } from './studentAttempts';
import { registry } from '../engine/registry';
import { resetInstructorSession, clearSessionUnlocks } from './cryptoAuth';
import { clearDecryptedCache } from './solutionCrypto';

export interface PortfolioDataPackage {
  schemaVersion: '1.0';
  app: 'Visual TDA';
  exportedAt: string;
  summary: {
    totalExercises: number;
    completedCount: number;
    passedCount: number;
    attemptsCount: number;
    totalMeaningfulLines: number;
  };
  records: Record<string, ExerciseProgressRecord>;
  completedExerciseIds: string[];
  attempts: Record<string, StudentAttemptRecord[]>;
  approvedSolutions: Record<string, StudentAttemptRecord>;
}

const STORAGE_KEY_COMPLETED = 'visual_tda_completed_exercises';
const STORAGE_KEY_RECORDS = 'visual_tda_student_progress_records';
const STORAGE_PREFIX_ATTEMPTS = 'visual_tda_attempts_';
const STORAGE_PREFIX_APPROVED = 'visual_tda_approved_solution_';
const MAX_IMPORT_JSON_CHARS = 2 * 1024 * 1024; // 2 MB cap
const MAX_ATTEMPT_CODE_CHARS = 50 * 1024; // 50 KB per attempt
const MAX_ATTEMPTS_PER_EXERCISE = 50;

const ALLOWED_STATES: ReadonlySet<string> = new Set<ExerciseProgressState>([
  'unseen',
  'exploring',
  'attempted',
  'testing',
  'passed',
  'completed'
]);
const DANGEROUS_KEYS: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeRecord(exId: string, raw: unknown, validExerciseIds: Set<string>): ExerciseProgressRecord | null {
  if (!validExerciseIds.has(exId) || DANGEROUS_KEYS.has(exId)) return null;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.state !== 'string' || !ALLOWED_STATES.has(obj.state)) return null;
  if (typeof obj.updatedAt !== 'number' || !Number.isFinite(obj.updatedAt) || obj.updatedAt < 0) return null;

  const clean: ExerciseProgressRecord = {
    state: obj.state as ExerciseProgressState,
    updatedAt: obj.updatedAt
  };
  if (typeof obj.passedTestsCount === 'number' && Number.isFinite(obj.passedTestsCount) && obj.passedTestsCount >= 0) {
    clean.passedTestsCount = obj.passedTestsCount;
  }
  if (typeof obj.totalTestsCount === 'number' && Number.isFinite(obj.totalTestsCount) && obj.totalTestsCount >= 0) {
    clean.totalTestsCount = obj.totalTestsCount;
  }
  return clean;
}

function sanitizeAttempt(exId: string, raw: unknown): StudentAttemptRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.code !== 'string' || obj.code.length > MAX_ATTEMPT_CODE_CHARS) return null;
  if (typeof obj.passed !== 'boolean') return null;

  return {
    id: typeof obj.id === 'string' && obj.id.length > 0 && obj.id.length <= 128 ? obj.id : `imp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    exerciseId: exId,
    timestamp: typeof obj.timestamp === 'number' && Number.isFinite(obj.timestamp) ? obj.timestamp : Date.now(),
    code: obj.code,
    passed: obj.passed,
    passedTestsCount: typeof obj.passedTestsCount === 'number' && Number.isFinite(obj.passedTestsCount) ? obj.passedTestsCount : 0,
    totalTestsCount: typeof obj.totalTestsCount === 'number' && Number.isFinite(obj.totalTestsCount) ? obj.totalTestsCount : 0,
    meaningfulLinesCount: typeof obj.meaningfulLinesCount === 'number' && Number.isFinite(obj.meaningfulLinesCount) ? obj.meaningfulLinesCount : 0,
    engine: obj.engine === 'pyodide' ? 'pyodide' : 'ts',
    executionTimeMs: typeof obj.executionTimeMs === 'number' && Number.isFinite(obj.executionTimeMs) ? obj.executionTimeMs : null
  };
}

export function exportPortfolioData(): PortfolioDataPackage {
  const records: Record<string, ExerciseProgressRecord> = {};
  const completedIds: string[] = [];
  const attempts: Record<string, StudentAttemptRecord[]> = {};
  const approvedSolutions: Record<string, StudentAttemptRecord> = {};

  try {
    const rawRecords = localStorage.getItem(STORAGE_KEY_RECORDS);
    if (rawRecords) {
      const parsed = JSON.parse(rawRecords);
      if (parsed && typeof parsed === 'object') {
        Object.assign(records, parsed);
      }
    }
  } catch {
    // Ignore read errors
  }

  try {
    const rawCompleted = localStorage.getItem(STORAGE_KEY_COMPLETED);
    if (rawCompleted) {
      const parsed = JSON.parse(rawCompleted);
      if (Array.isArray(parsed)) {
        completedIds.push(...parsed);
      }
    }
  } catch {
    // Ignore read errors
  }

  const allExercises = registry.getExercises();
  let totalAttempts = 0;
  let totalMeaningfulLines = 0;

  for (const ex of allExercises) {
    try {
      const rawAttempts = localStorage.getItem(`${STORAGE_PREFIX_ATTEMPTS}${ex.id}`);
      if (rawAttempts) {
        const parsed = JSON.parse(rawAttempts);
        if (Array.isArray(parsed) && parsed.length > 0) {
          attempts[ex.id] = parsed;
          totalAttempts += parsed.length;
          for (const att of parsed) {
            totalMeaningfulLines += att.meaningfulLinesCount || 0;
          }
        }
      }
    } catch {
      // Ignore
    }

    try {
      const rawApproved = localStorage.getItem(`${STORAGE_PREFIX_APPROVED}${ex.id}`);
      if (rawApproved) {
        const parsed = JSON.parse(rawApproved);
        if (parsed && typeof parsed.code === 'string') {
          approvedSolutions[ex.id] = parsed;
        }
      }
    } catch {
      // Ignore
    }
  }

  const passedCount = Object.values(records).filter(
    (r) => r.state === 'passed' || r.state === 'completed'
  ).length;

  return {
    schemaVersion: '1.0',
    app: 'Visual TDA',
    exportedAt: new Date().toISOString(),
    summary: {
      totalExercises: allExercises.length,
      completedCount: completedIds.length,
      passedCount,
      attemptsCount: totalAttempts,
      totalMeaningfulLines
    },
    records,
    completedExerciseIds: completedIds,
    attempts,
    approvedSolutions
  };
}

export function exportPortfolioMarkdown(lang: 'es' | 'en' = 'es'): string {
  const pkg = exportPortfolioData();
  const allExercises = registry.getExercises();

  let md = `# Visual TDA — ${lang === 'es' ? 'Portafolio Académico de Soluciones' : 'Academic Solutions Portfolio'}\n\n`;
  md += `> ${lang === 'es' ? 'Exportado el' : 'Exported on'}: ${new Date(pkg.exportedAt).toLocaleString()}\n\n`;

  md += `## ${lang === 'es' ? '1. Resumen de Dominio' : '1. Mastery Summary'}\n\n`;
  md += `| ${lang === 'es' ? 'Métrica' : 'Metric'} | ${lang === 'es' ? 'Valor' : 'Value'} |\n`;
  md += `| :--- | :--- |\n`;
  md += `| ${lang === 'es' ? 'Ejercicios Completados' : 'Completed Exercises'} | **${pkg.summary.completedCount}** / ${pkg.summary.totalExercises} |\n`;
  md += `| ${lang === 'es' ? 'Intentos Totales Registrados' : 'Total Recorded Attempts'} | ${pkg.summary.attemptsCount} |\n`;
  md += `| ${lang === 'es' ? 'Líneas Significativas de Código' : 'Meaningful Code Lines'} | ${pkg.summary.totalMeaningfulLines} |\n\n`;

  md += `## ${lang === 'es' ? '2. Soluciones Aprobadas' : '2. Approved Solutions'}\n\n`;

  let solutionCount = 0;
  for (const ex of allExercises) {
    const solution = pkg.approvedSolutions[ex.id];
    if (solution && solution.code) {
      solutionCount++;
      const title = ex.title[lang] || ex.title.es;
      md += `### ${solutionCount}. ${title} (\`${ex.id}\`)\n\n`;
      md += `- **${lang === 'es' ? 'Categoría' : 'Category'}**: ${ex.categoryId}\n`;
      md += `- **${lang === 'es' ? 'Dificultad' : 'Difficulty'}**: ${ex.difficulty} / 5\n`;
      md += `- **${lang === 'es' ? 'Pruebas Superadas' : 'Passed Tests'}**: ${solution.passedTestsCount} / ${solution.totalTestsCount}\n`;
      md += `- **${lang === 'es' ? 'Fecha de Aprobación' : 'Approval Date'}**: ${new Date(solution.timestamp).toLocaleString()}\n\n`;
      md += `\`\`\`python\n${solution.code.trim()}\n\`\`\`\n\n`;
    }
  }

  if (solutionCount === 0) {
    md += `*${lang === 'es' ? 'Aún no hay soluciones aprobadas en este dispositivo.' : 'No approved solutions on this device yet.'}*\n\n`;
  }

  return md;
}

export function importPortfolioData(rawJson: string): {
  success: boolean;
  importedCount: number;
  error?: string;
} {
  try {
    if (!rawJson || typeof rawJson !== 'string') {
      return { success: false, importedCount: 0, error: 'JSON vacío o inválido' };
    }
    if (rawJson.length > MAX_IMPORT_JSON_CHARS) {
      return { success: false, importedCount: 0, error: 'El archivo excede el límite máximo permitido de 2 MB' };
    }

    const data = JSON.parse(rawJson);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { success: false, importedCount: 0, error: 'Estructura de paquete inválida' };
    }

    if (data.app !== 'Visual TDA' || data.schemaVersion !== '1.0') {
      return { success: false, importedCount: 0, error: 'El archivo no corresponde a un portafolio válido de Visual TDA' };
    }

    const validExerciseIds = new Set(registry.getExercises().map((e) => e.id));
    let count = 0;

    // 1. Validate & restore records strictly for known exercise IDs
    if (data.records !== undefined) {
      if (!data.records || typeof data.records !== 'object' || Array.isArray(data.records)) {
        return { success: false, importedCount: 0, error: 'El campo records tiene un formato inválido' };
      }
      const currentRaw = localStorage.getItem(STORAGE_KEY_RECORDS);
      const current = currentRaw ? JSON.parse(currentRaw) : {};
      const merged: Record<string, ExerciseProgressRecord> = Object.create(null);
      if (current && typeof current === 'object' && !Array.isArray(current)) {
        for (const [k, v] of Object.entries(current)) {
          if (!DANGEROUS_KEYS.has(k) && validExerciseIds.has(k)) {
            merged[k] = v as ExerciseProgressRecord;
          }
        }
      }
      for (const [exId, recRaw] of Object.entries(data.records as Record<string, unknown>)) {
        if (!Object.prototype.hasOwnProperty.call(data.records, exId)) continue;
        const cleanRec = sanitizeRecord(exId, recRaw, validExerciseIds);
        if (cleanRec) {
          merged[exId] = cleanRec;
          count++;
        }
      }
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify({ ...merged }));
    }

    // 2. Validate & restore completed list strictly for known exercise IDs
    if (Array.isArray(data.completedExerciseIds)) {
      const currentRaw = localStorage.getItem(STORAGE_KEY_COMPLETED);
      const current: string[] = currentRaw ? JSON.parse(currentRaw) : [];
      const set = new Set(current.filter((id) => typeof id === 'string' && validExerciseIds.has(id)));
      for (const id of data.completedExerciseIds) {
        if (typeof id === 'string' && validExerciseIds.has(id)) {
          set.add(id);
        }
      }
      localStorage.setItem(STORAGE_KEY_COMPLETED, JSON.stringify(Array.from(set)));
    }

    // 3. Validate & restore attempts strictly per known exercise ID
    if (data.attempts && typeof data.attempts === 'object' && !Array.isArray(data.attempts)) {
      for (const [exId, attList] of Object.entries(data.attempts as Record<string, unknown>)) {
        if (DANGEROUS_KEYS.has(exId) || !validExerciseIds.has(exId) || !Array.isArray(attList)) continue;
        const currentRaw = localStorage.getItem(`${STORAGE_PREFIX_ATTEMPTS}${exId}`);
        const current: StudentAttemptRecord[] = currentRaw ? JSON.parse(currentRaw) : [];
        const ids = new Set(current.map((a) => a.id));
        const sanitizedNew = attList
          .slice(0, MAX_ATTEMPTS_PER_EXERCISE)
          .map((item) => sanitizeAttempt(exId, item))
          .filter((item): item is StudentAttemptRecord => item !== null && !ids.has(item.id));
        const merged = [...sanitizedNew, ...current].slice(0, MAX_ATTEMPTS_PER_EXERCISE);
        localStorage.setItem(`${STORAGE_PREFIX_ATTEMPTS}${exId}`, JSON.stringify(merged));
      }
    }

    // 4. Validate & restore approved solutions strictly per known exercise ID
    if (data.approvedSolutions && typeof data.approvedSolutions === 'object' && !Array.isArray(data.approvedSolutions)) {
      for (const [exId, sol] of Object.entries(data.approvedSolutions as Record<string, unknown>)) {
        if (DANGEROUS_KEYS.has(exId) || !validExerciseIds.has(exId)) continue;
        const cleanSol = sanitizeAttempt(exId, sol);
        if (cleanSol) {
          localStorage.setItem(`${STORAGE_PREFIX_APPROVED}${exId}`, JSON.stringify(cleanSol));
        }
      }
    }

    window.dispatchEvent(new Event('storage'));

    return {
      success: true,
      importedCount: count
    };
  } catch (err) {
    return {
      success: false,
      importedCount: 0,
      error: err instanceof Error ? err.message : 'Error desconocido al procesar el archivo'
    };
  }
}

/**
 * Deletes all Visual TDA localStorage, sessionStorage, and in-memory session state.
 * Intended for shared lab / classroom computers on explicit user confirmation.
 */
export function clearAllLocalUserData(): void {
  resetInstructorSession();
  clearSessionUnlocks();
  clearDecryptedCache();

  try {
    if (typeof localStorage !== 'undefined') {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('visual_tda_') || key.startsWith('v_tda_'))) {
          keysToRemove.push(key);
        }
      }
      for (const k of keysToRemove) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    if (typeof sessionStorage !== 'undefined') {
      const sKeysToRemove: string[] = [];
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && (key.startsWith('visual_tda_') || key.startsWith('v_tda_') || key.startsWith('vtda_'))) {
          sKeysToRemove.push(key);
        }
      }
      for (const k of sKeysToRemove) {
        sessionStorage.removeItem(k);
      }
    }
  } catch {
    // ignore storage errors
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('visual-tda:data-cleared'));
  }
}

export function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
