// Carga diferida bajo demanda (code-splitting) de las soluciones de referencia en Python.
// Se importa dinámicamente solo cuando el estudiante completa/desbloquea la fase o activa Modo Docente.

import bellmanFordDpSolution from '../../exercises/bellman-ford-dp/solution.py?raw';
import closestPairDycSolution from '../../exercises/closest-pair-dyc/solution.py?raw';
import coinChangeDpSolution from '../../exercises/coin-change-dp/solution.py?raw';
import dijkstraGreedySolution from '../../exercises/dijkstra-greedy/solution.py?raw';
import graphColoringBacktrackingSolution from '../../exercises/graph-coloring-backtracking/solution.py?raw';
import hamiltonianCycleBacktrackingSolution from '../../exercises/hamiltonian-cycle-backtracking/solution.py?raw';
import huffmanCodingGreedySolution from '../../exercises/huffman-coding-greedy/solution.py?raw';
import intervalPartitioningGreedySolution from '../../exercises/interval-partitioning-greedy/solution.py?raw';
import intervalSchedulingSolution from '../../exercises/interval-scheduling/solution.py?raw';
import inversionCountingDycSolution from '../../exercises/inversion-counting-dyc/solution.py?raw';
import juanElVagoSolution from '../../exercises/juan-el-vago/solution.py?raw';
import karatsubaDycSolution from '../../exercises/karatsuba-dyc/solution.py?raw';
import knapsackBranchAndBoundSolution from '../../exercises/knapsack-branch-and-bound/solution.py?raw';
import knapsackDpSolution from '../../exercises/knapsack-dp/solution.py?raw';
import knapsackGreedySolution from '../../exercises/knapsack-greedy/solution.py?raw';
import knightsTourBacktrackingSolution from '../../exercises/knights-tour-backtracking/solution.py?raw';
import kruskalMstGreedySolution from '../../exercises/kruskal-mst-greedy/solution.py?raw';
import lcsDpSolution from '../../exercises/lcs-dp/solution.py?raw';
import linearProgrammingSolution from '../../exercises/linear-programming/solution.py?raw';
import majorityElementDycSolution from '../../exercises/majority-element-dyc/solution.py?raw';
import maxFlowSolution from '../../exercises/max-flow/solution.py?raw';
import maxSubarrayDycSolution from '../../exercises/max-subarray-dyc/solution.py?raw';
import medianOfMediansDycSolution from '../../exercises/median-of-medians-dyc/solution.py?raw';
import mergeSortSolution from '../../exercises/merge-sort/solution.py?raw';
import minimizeLatenessGreedySolution from '../../exercises/minimize-lateness-greedy/solution.py?raw';
import nQueensSolution from '../../exercises/n-queens/solution.py?raw';
import peakFindingDycSolution from '../../exercises/peak-finding-dyc/solution.py?raw';
import randomizedFairCoinSolution from '../../exercises/randomized-fair-coin/solution.py?raw';
import rnaSecondaryStructureDpSolution from '../../exercises/rna-secondary-structure-dp/solution.py?raw';
import roadAntennasGreedySolution from '../../exercises/road-antennas-greedy/solution.py?raw';
import segmentedLeastSquaresDpSolution from '../../exercises/segmented-least-squares-dp/solution.py?raw';
import subsetSumBacktrackingSolution from '../../exercises/subset-sum-backtracking/solution.py?raw';
import sudokuBacktrackingSolution from '../../exercises/sudoku-backtracking/solution.py?raw';
import tspBranchAndBoundSolution from '../../exercises/tsp-branch-and-bound/solution.py?raw';
import vertexCoverApproxSolution from '../../exercises/vertex-cover-approx/solution.py?raw';
import vertexCoverReductionSolution from '../../exercises/vertex-cover-reduction/solution.py?raw';
import weightedIntervalSchedulingSolution from '../../exercises/weighted-interval-scheduling/solution.py?raw';

export const CANONICAL_SOLUTIONS: Record<string, string> = {
  'bellman-ford-dp': bellmanFordDpSolution,
  'closest-pair-dyc': closestPairDycSolution,
  'coin-change-dp': coinChangeDpSolution,
  'dijkstra-greedy': dijkstraGreedySolution,
  'graph-coloring-backtracking': graphColoringBacktrackingSolution,
  'hamiltonian-cycle-backtracking': hamiltonianCycleBacktrackingSolution,
  'huffman-coding-greedy': huffmanCodingGreedySolution,
  'interval-partitioning-greedy': intervalPartitioningGreedySolution,
  'interval-scheduling': intervalSchedulingSolution,
  'inversion-counting-dyc': inversionCountingDycSolution,
  'juan-el-vago': juanElVagoSolution,
  'karatsuba-dyc': karatsubaDycSolution,
  'knapsack-branch-and-bound': knapsackBranchAndBoundSolution,
  'knapsack-dp': knapsackDpSolution,
  'knapsack-greedy': knapsackGreedySolution,
  'knights-tour-backtracking': knightsTourBacktrackingSolution,
  'kruskal-mst-greedy': kruskalMstGreedySolution,
  'lcs-dp': lcsDpSolution,
  'linear-programming': linearProgrammingSolution,
  'linear-programming-formulation': linearProgrammingSolution,
  'majority-element-dyc': majorityElementDycSolution,
  'max-flow': maxFlowSolution,
  'max-subarray-dyc': maxSubarrayDycSolution,
  'median-of-medians-dyc': medianOfMediansDycSolution,
  'merge-sort': mergeSortSolution,
  'minimize-lateness-greedy': minimizeLatenessGreedySolution,
  'n-queens': nQueensSolution,
  'peak-finding-dyc': peakFindingDycSolution,
  'randomized-fair-coin': randomizedFairCoinSolution,
  'rna-secondary-structure-dp': rnaSecondaryStructureDpSolution,
  'road-antennas-greedy': roadAntennasGreedySolution,
  'segmented-least-squares-dp': segmentedLeastSquaresDpSolution,
  'subset-sum-backtracking': subsetSumBacktrackingSolution,
  'sudoku-backtracking': sudokuBacktrackingSolution,
  'tsp-branch-and-bound': tspBranchAndBoundSolution,
  'vertex-cover-approx': vertexCoverApproxSolution,
  'vertex-cover-reduction': vertexCoverReductionSolution,
  'weighted-interval-scheduling': weightedIntervalSchedulingSolution
};
