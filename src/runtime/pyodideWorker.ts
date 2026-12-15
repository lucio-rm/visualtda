import { WorkerInboundMessage, WorkerRunResponse, WorkerInitResponse } from './workerProtocol';

// Declaration for Pyodide in Worker global context
declare function importScripts(...urls: string[]): void;

let pyodideInstance: any = null; // eslint-disable-line @typescript-eslint/no-explicit-any
let isInitializing = false;

const PYODIDE_CDN_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const MAX_USER_CODE_BYTES = 200 * 1024;
const MAX_HARNESS_CODE_BYTES = 64 * 1024;

async function ensurePyodide(): Promise<any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (pyodideInstance) return pyodideInstance;

  if (isInitializing) {
    while (isInitializing) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    if (pyodideInstance) return pyodideInstance;
  }

  isInitializing = true;
  try {
    let loader: ((options?: { indexURL?: string }) => Promise<any>) | null = null; // eslint-disable-line @typescript-eslint/no-explicit-any

    // 1. Primary: ES Module dynamic import for modern module workers
    try {
      const pyodideModule = await import(/* @vite-ignore */ `${PYODIDE_CDN_URL}pyodide.mjs`);
      loader = pyodideModule.loadPyodide;
    } catch {
      // 2. Fallback: Classic worker importScripts
      if (typeof importScripts === 'function') {
        importScripts(`${PYODIDE_CDN_URL}pyodide.js`);
        loader = (self as any).loadPyodide; // eslint-disable-line @typescript-eslint/no-explicit-any
      }
    }

    if (!loader) {
      throw new Error('El cargador de Pyodide no está disponible en este entorno.');
    }

    pyodideInstance = await loader({
      indexURL: PYODIDE_CDN_URL
    });
    isInitializing = false;
    return pyodideInstance;
  } catch (err: unknown) {
    isInitializing = false;
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Fallo al cargar el entorno Pyodide en Web Worker: ${msg}`);
  }
}

self.onmessage = async (event: MessageEvent<WorkerInboundMessage>) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object' || !('type' in msg) || typeof msg.id !== 'string') return;

  if (msg.type === 'init') {
    try {
      await ensurePyodide();
      const response: WorkerInitResponse = {
        id: msg.id,
        type: 'init_result',
        success: true,
        ready: true
      };
      self.postMessage(response);
    } catch (err: unknown) {
      const response: WorkerInitResponse = {
        id: msg.id,
        type: 'init_result',
        success: false,
        ready: false,
        error: err instanceof Error ? err.message : String(err)
      };
      self.postMessage(response);
    }
    return;
  }

  if (msg.type === 'run') {
    const startTime = performance.now();

    if (
      typeof msg.code !== 'string' ||
      typeof msg.functionName !== 'string' ||
      !Array.isArray(msg.args) ||
      msg.code.length > MAX_USER_CODE_BYTES ||
      (msg.harnessCode !== undefined && (typeof msg.harnessCode !== 'string' || msg.harnessCode.length > MAX_HARNESS_CODE_BYTES)) ||
      (msg.harnessEntryFunction !== undefined && typeof msg.harnessEntryFunction !== 'string')
    ) {
      self.postMessage({
        id: msg.id,
        type: 'run_result',
        success: false,
        error: 'Solicitud de ejecución inválida o demasiado grande para el entorno Web Worker.',
        executionTimeMs: 0
      } satisfies WorkerRunResponse);
      return;
    }

    try {
      const pyodide = await ensurePyodide();

      // Pass user inputs as Pyodide globals to avoid string interpolation injection.
      pyodide.globals.set('__user_code', msg.code);
      pyodide.globals.set('__user_fn_name', msg.functionName);
      pyodide.globals.set('__user_args_json', JSON.stringify(msg.args));
      pyodide.globals.set('__harness_code', msg.harnessCode || '');
      pyodide.globals.set('__harness_entry', msg.harnessEntryFunction || '');

      // Fixed wrapper script — no string interpolation of user inputs
      const wrapperScript = `
import sys, io, json as __vtda_json_mod, traceback as __vtda_tb

__vtda_json_dumps = __vtda_json_mod.dumps
__vtda_json_loads = __vtda_json_mod.loads
__stdout_buffer = io.StringIO()
__old_stdout = sys.stdout
sys.stdout = __stdout_buffer

__execution_error = None
__raw_result = None
__MAX_STDOUT_BYTES = 65536  # 64 KB pedagogical quota to prevent memory DoS

try:
    # 1. Execute untrusted student code in a fresh isolated namespace
    __ns = {}
    exec(__user_code, __ns)

    # 2. Resolve target student function (supporting Spanish & English aliases)
    __target_fn = __ns.get(__user_fn_name)
    if __target_fn is None:
        __ALIASES = {
            'resolver_n_reinas': ['solve_n_queens', 'n_queens'],
            'subconjuntos_que_suman': ['subsets_summing_to', 'subset_sum'],
            'colorear_grafo': ['color_graph', 'graph_coloring'],
            'resolver_sudoku': ['solve_sudoku'],
            'ciclo_hamiltoniano': ['hamiltonian_cycle'],
            'tsp_branch_and_bound': ['tsp_branch_and_bound', 'tsp_bb'],
            'mochila_branch_and_bound': ['knapsack_branch_and_bound', 'knapsack_bb'],
            'recorrido_caballo': ['knights_tour', 'knight_tour'],
            'merge_sort': ['merge_sort'],
            'subarreglo_cruzado': ['max_crossing_subarray', 'cross_subarray'],
            'buscar_pico': ['find_peak', 'peak_finding'],
            'contar_inversiones': ['count_inversions', 'inversion_counting'],
            'par_mas_cercano': ['closest_pair'],
            'multiplicar_karatsuba': ['karatsuba_multiply', 'karatsuba'],
            'k_esimo_elemento': ['kth_element', 'select_kth'],
            'elemento_mayoritario': ['majority_element'],
            'seleccion_intervalos': ['interval_scheduling', 'select_intervals'],
            'mochila_fraccionaria': ['mochila_fraccionaria', 'fractional_knapsack_greedy', 'fractional_knapsack'],
            'construir_antenas': ['build_antennas', 'road_antennas'],
            'particionar_intervalos': ['interval_partitioning', 'partition_intervals'],
            'codificar_huffman': ['huffman_encoding', 'huffman_coding', 'build_huffman'],
            'minimizar_retraso_maximo': ['minimize_lateness', 'min_lateness'],
            'dijkstra': ['dijkstra'],
            'kruskal_mst': ['kruskal_mst', 'kruskal'],
            'mochila_dp': ['knapsack_dp', 'knapsack'],
            'juan_el_vago': ['lazy_juan', 'juan_lazy', 'house_robber'],
            'cambio_monedas_minimo': ['min_coin_change', 'coin_change'],
            'subsecuencia_comun_mas_larga': ['longest_common_subsequence', 'lcs'],
            'planificar_intervalos_ponderados': ['weighted_interval_scheduling', 'wis'],
            'minimos_cuadrados_segmentados': ['segmented_least_squares'],
            'estructura_secundaria_arn': ['rna_secondary_structure'],
            'bellman_ford': ['bellman_ford'],
            'edmonds_karp': ['edmonds_karp', 'max_flow'],
            'resolver_lp_2d': ['solve_lp_2d'],
            'reducir_instancia_is_a_vc': ['reduce_is_to_vc'],
            'cobertura_vertices_2aprox': ['vertex_cover_2approx'],
            'moneda_equilibrada': ['fair_coin', 'randomized_fair_coin']
        }
        for __alias in __ALIASES.get(__user_fn_name, []):
            if __alias in __ns:
                __target_fn = __ns[__alias]
                break

    if __target_fn is None or not callable(__target_fn):
        raise NameError(f"La función '{__user_fn_name}' no fue definida en el código.")

    __args_parsed = __vtda_json_loads(__user_args_json)

    # 3. Execute optional evaluation harness in its own separate namespace
    if __harness_code and __harness_entry:
        __harness_ns = {'__student_fn': __target_fn}
        exec(__harness_code, __harness_ns)
        __harness_fn = __harness_ns.get(__harness_entry)
        if __harness_fn is None or not callable(__harness_fn):
            raise NameError(f"Error interno de evaluación: '{__harness_entry}' no disponible.")
        __raw_result = __harness_fn(*__args_parsed)
    else:
        __raw_result = __target_fn(*__args_parsed)
except BaseException:
    __execution_error = __vtda_tb.format_exc()
finally:
    sys.stdout = __old_stdout
    __captured_stdout = __stdout_buffer.getvalue()
    if len(__captured_stdout) > __MAX_STDOUT_BYTES:
        __captured_stdout = __captured_stdout[:__MAX_STDOUT_BYTES] + "\\n... [Salida truncada: límite pedagógico de 64 KB alcanzado] ..."

try:
    __serialized_output = __vtda_json_dumps({
        "success": __execution_error is None,
        "result": __raw_result,
        "stdout": __captured_stdout,
        "error": __execution_error
    })
except (TypeError, OverflowError):
    __serialized_output = __vtda_json_dumps({
        "success": False,
        "result": None,
        "stdout": __captured_stdout,
        "error": f"Error de serialización: el valor retornado ({type(__raw_result).__name__}) no puede convertirse a JSON. Asegúrate de retornar estructuras estándar (listas, diccionarios, enteros, flotantes, cadenas o booleanos)."
    })
`;

      try {
        pyodide.runPython(wrapperScript);
        const serializedJson = pyodide.globals.get('__serialized_output');
        const parsed = JSON.parse(serializedJson);

        const endTime = performance.now();
        const response: WorkerRunResponse = {
          id: msg.id,
          type: 'run_result',
          success: parsed.success,
          result: parsed.result,
          stdout: parsed.stdout,
          error: parsed.error,
          executionTimeMs: Math.round(endTime - startTime)
        };

        self.postMessage(response);
      } finally {
        // Clean up globals to prevent cross-execution leakage
        const tempKeys = [
          '__user_code',
          '__user_fn_name',
          '__user_args_json',
          '__harness_code',
          '__harness_entry',
          '__serialized_output',
          '__raw_result',
          '__captured_stdout',
          '__execution_error',
          '__ns',
          '__harness_ns',
          '__target_fn',
          '__harness_fn',
          '__args_parsed',
          '__stdout_buffer'
        ];
        for (const k of tempKeys) {
          try {
            pyodide.globals.delete(k);
          } catch {
            // ignore missing keys
          }
        }
      }
    } catch (err: unknown) {
      const endTime = performance.now();
      const response: WorkerRunResponse = {
        id: msg.id,
        type: 'run_result',
        success: false,
        error: err instanceof Error ? err.message : String(err),
        executionTimeMs: Math.round(endTime - startTime)
      };
      self.postMessage(response);
    }
  }
};
