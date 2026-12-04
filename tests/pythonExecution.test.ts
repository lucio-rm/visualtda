import { describe, it, expect } from 'vitest';
import { PythonExecutionService } from '../src/runtime/pythonExecutionService';
import { WorkerRunRequest, WorkerRunResponse } from '../src/runtime/workerProtocol';

describe('PythonExecutionService & Worker Protocol', () => {
  it('instantiates service and handles non-browser environment gracefully', async () => {
    const service = new PythonExecutionService();
    expect(service.isReady()).toBe(false);

    if (!service.isSupported) {
      const ready = await service.initWorker();
      expect(ready).toBe(false);
    }
  });

  it('validates WorkerRunRequest and WorkerRunResponse contract schema', () => {
    const request: WorkerRunRequest = {
      id: 'req-1',
      type: 'run',
      code: 'def resolver(): return 42',
      functionName: 'resolver',
      args: [],
      timeoutMs: 3000
    };

    expect(request.id).toBe('req-1');
    expect(request.type).toBe('run');
    expect(request.functionName).toBe('resolver');

    const response: WorkerRunResponse = {
      id: 'req-1',
      type: 'run_result',
      success: true,
      result: 42,
      executionTimeMs: 12
    };

    expect(response.success).toBe(true);
    expect(response.result).toBe(42);
    expect(response.executionTimeMs).toBe(12);
  });

  it('runs n-queens test suite with simulated mock Python execution', async () => {
    const { runPythonTests } = await import('../src/runtime/pythonTestRunner');

    const mockService = {
      isSupported: true,
      isReady: () => true,
      initWorker: async () => true,
      executePython: async (_code: string, fnName: string, args: unknown[]) => {
        if (fnName === 'resolver_n_reinas') {
          const n = args[0] as number;
          if (n === 4) {
            return {
              id: 'mock-1',
              type: 'run_result' as const,
              success: true,
              result: [
                [1, 3, 0, 2],
                [2, 0, 3, 1]
              ],
              stdout: 'Probando N=4\n',
              executionTimeMs: 15
            };
          }
          if (n === 1) {
            return {
              id: 'mock-2',
              type: 'run_result' as const,
              success: true,
              result: [[0]],
              executionTimeMs: 2
            };
          }
        }
        return {
          id: 'mock-err',
          type: 'run_result' as const,
          success: false,
          error: 'Function not found',
          executionTimeMs: 0
        };
      }
    } as unknown as PythonExecutionService;

    const evalResult = await runPythonTests('n-queens', 'def resolver_n_reinas(n): pass', mockService);
    expect(evalResult.passed).toBe(true);
    expect(evalResult.totalPassed).toBe(2);
    expect(evalResult.totalTests).toBe(2);
    expect(evalResult.stdout).toContain('Probando N=4');
  });

  it('captures Python runtime syntax errors or exceptions cleanly', async () => {
    const { runPythonTests } = await import('../src/runtime/pythonTestRunner');

    const errorService = {
      isSupported: true,
      isReady: () => true,
      initWorker: async () => true,
      executePython: async () => {
        return {
          id: 'mock-err',
          type: 'run_result' as const,
          success: false,
          error: 'SyntaxError: invalid syntax (solucion.py, line 3)',
          executionTimeMs: 5
        };
      }
    } as unknown as PythonExecutionService;

    const evalResult = await runPythonTests('n-queens', 'def broken_code', errorService);
    expect(evalResult.passed).toBe(false);
    expect(evalResult.runtimeError).toContain('SyntaxError');
  });

  it('handles worker timeout cancellation and returns pedagogical error message', async () => {
    const { runPythonTests } = await import('../src/runtime/pythonTestRunner');

    const timeoutService = {
      isSupported: true,
      isReady: () => true,
      initWorker: async () => true,
      executePython: async () => {
        return {
          id: 'timeout-err',
          type: 'run_result' as const,
          success: false,
          error: 'Tiempo de ejecución excedido (5000 ms). Se canceló la ejecución para prevenir un bucle infinito.',
          executionTimeMs: 5000
        };
      }
    } as unknown as PythonExecutionService;

    const evalResult = await runPythonTests('n-queens', 'while True: pass', timeoutService);
    expect(evalResult.passed).toBe(false);
    expect(evalResult.runtimeError).toContain('Tiempo de ejecución excedido');
  });

  it('handles BaseException and sys.exit cleanly without crashing', async () => {
    const { runPythonTests } = await import('../src/runtime/pythonTestRunner');

    const sysExitService = {
      isSupported: true,
      isReady: () => true,
      initWorker: async () => true,
      executePython: async () => {
        return {
          id: 'sysexit-err',
          type: 'run_result' as const,
          success: false,
          error: 'SystemExit: 1\nTraceback (most recent call last):\n  File "<string>", line 2, in <module>\nSystemExit: 1',
          executionTimeMs: 4
        };
      }
    } as unknown as PythonExecutionService;

    const evalResult = await runPythonTests('n-queens', 'import sys; sys.exit(1)', sysExitService);
    expect(evalResult.passed).toBe(false);
    expect(evalResult.runtimeError).toContain('SystemExit');
  });

  it('handles pedagogical stdout quota truncation gracefully', async () => {
    const { runPythonTests } = await import('../src/runtime/pythonTestRunner');

    const largeStdoutService = {
      isSupported: true,
      isReady: () => true,
      initWorker: async () => true,
      executePython: async () => {
        return {
          id: 'stdout-trunc',
          type: 'run_result' as const,
          success: true,
          result: [[0]],
          stdout: 'A'.repeat(65536) + '\n... [Salida truncada: límite pedagógico de 64 KB alcanzado] ...',
          executionTimeMs: 18
        };
      }
    } as unknown as PythonExecutionService;

    const evalResult = await runPythonTests('n-queens', 'print("A" * 100000); def resolver_n_reinas(n): return [[0]]', largeStdoutService);
    expect(evalResult.stdout).toContain('Salida truncada: límite pedagógico de 64 KB alcanzado');
  });

  it('rejects oversized student code exceeding 200 KB limit', async () => {
    const service = new PythonExecutionService();
    const oversizedCode = 'x = 1\n'.repeat(40000); // > 200 KB
    const res = await service.executePython(oversizedCode, 'resolver_n_reinas', [4]);
    expect(res.success).toBe(false);
    expect(res.error).toContain('200 KB');
  });

  it('resets worker state cleanly when resetWorker() is called', () => {
    const service = new PythonExecutionService();
    expect(() => service.resetWorker()).not.toThrow();
    expect(service.isReady()).toBe(false);
  });

  it('passes isolated harness options (without user code concatenation) for sudoku-backtracking and randomized-fair-coin', async () => {
    const { runPythonTests } = await import('../src/runtime/pythonTestRunner');
    const capturedCalls: Array<{ code: string; fnName: string; hasHarness: boolean; entry?: string }> = [];

    const harnessSpyService = {
      isSupported: true,
      isReady: () => true,
      initWorker: async () => true,
      executePython: async (
        code: string,
        fnName: string,
        _args: unknown[],
        _timeoutMs?: number,
        harness?: { harnessCode: string; harnessEntryFunction: string }
      ) => {
        capturedCalls.push({
          code,
          fnName,
          hasHarness: Boolean(harness?.harnessCode),
          entry: harness?.harnessEntryFunction
        });

        if (fnName === 'resolver_sudoku') {
          return {
            id: 'mock-sudoku',
            type: 'run_result' as const,
            success: true,
            result: [
              true,
              [
                [5, 3, 4, 6, 7, 8, 9, 1, 2],
                [6, 7, 2, 1, 9, 5, 3, 4, 8],
                [1, 9, 8, 3, 4, 2, 5, 6, 7],
                [8, 5, 9, 7, 6, 1, 4, 2, 3],
                [4, 2, 6, 8, 5, 3, 7, 9, 1],
                [7, 1, 3, 9, 2, 4, 8, 5, 6],
                [9, 6, 1, 5, 3, 7, 2, 8, 4],
                [2, 8, 7, 4, 1, 9, 6, 3, 5],
                [3, 4, 5, 2, 8, 6, 1, 7, 9]
              ]
            ],
            executionTimeMs: 5
          };
        }

        if (harness?.harnessEntryFunction === '__evaluar_monte_carlo__') {
          return { id: 'mock-mc', type: 'run_result' as const, success: true, result: [200, 200], executionTimeMs: 5 };
        }
        return {
          id: 'mock-coin',
          type: 'run_result' as const,
          success: true,
          result: fnName === 'moneda_equilibrada' && capturedCalls.filter((c) => c.fnName === 'moneda_equilibrada').length === 1 ? 0 : 1,
          executionTimeMs: 3
        };
      }
    } as unknown as PythonExecutionService;

    const sudokuCode = 'def solve_sudoku(b):\n    return True\n"""';
    await runPythonTests('sudoku-backtracking', sudokuCode, harnessSpyService);
    const sudokuCall = capturedCalls.find((c) => c.fnName === 'resolver_sudoku');
    expect(sudokuCall).toBeDefined();
    expect(sudokuCall?.code).toBe(sudokuCode);
    expect(sudokuCall?.hasHarness).toBe(true);
    expect(sudokuCall?.entry).toBe('__sudoku_eval_wrapper');

    const coinCode = 'def fair_coin(source):\n    return 0\n';
    await runPythonTests('randomized-fair-coin', coinCode, harnessSpyService);
    const coinCalls = capturedCalls.filter((c) => c.fnName === 'moneda_equilibrada');
    expect(coinCalls.length).toBe(3);
    expect(coinCalls.every((c) => c.code === coinCode && c.hasHarness)).toBe(true);
  });
});

