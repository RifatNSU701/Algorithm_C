import type { TreeNodeDatum } from '@/components/visualizers/StateSpaceTree';
import type { SimulationStep } from '@/types/simulation';

export interface NQueensAttempt {
  row: number;
  col: number;
  safe: boolean;
  conflictReasons: string[];
  attackers: Array<{ row: number; col: number }>;
}

export interface NQueensState {
  n: number;
  findAll: boolean;
  board: number[]; // board[r] = col or -1
  row: number;
  col: number | null;
  cols: boolean[];
  diag1: boolean[]; // row - col + n - 1
  diag2: boolean[]; // row + col
  attempt: NQueensAttempt | null;
  isSolutionStep: boolean;
  isBacktrackStep: boolean;
  backtracks: number;
  nodesExplored: number;
  solutions: number[][];
  treeNodes: TreeNodeDatum[];
  activeNodeId: string | null;
  treeCondensed: boolean;
}

export const N_QUEENS_PSEUDOCODE: string[] = [
  'function solveNQueens(row):',
  '  if row == N:',
  '    recordSolution(board); return',
  '  for col <- 0 to N - 1:',
  '    if isSafe(row, col):',
  '      placeQueen(row, col)',
  '      solveNQueens(row + 1)',
  '      removeQueen(row, col)  // backtrack',
  '    else: prune (row, col)  // X Conflict',
];

export const N_QUEENS_CPP: string[] = [
  '#include <iostream>',
  '#include <vector>',
  'using namespace std;',
  '',
  'bool isSafe(int row, int col, int n, const vector<bool>& cols,',
  '            const vector<bool>& d1, const vector<bool>& d2) {',
  '    return !cols[col] && !d1[row - col + n - 1] && !d2[row + col];',
  '}',
  '',
  'void solve(int row, int n, vector<int>& board, vector<bool>& cols,',
  '           vector<bool>& d1, vector<bool>& d2, vector<vector<int>>& sols) {',
  '    if (row == n) {',
  '        sols.push_back(board);',
  '        return;',
  '    }',
  '    for (int col = 0; col < n; col++) {',
  '        if (isSafe(row, col, n, cols, d1, d2)) {',
  '            board[row] = col;',
  '            cols[col] = d1[row - col + n - 1] = d2[row + col] = true;',
  '            solve(row + 1, n, board, cols, d1, d2, sols);',
  '            cols[col] = d1[row - col + n - 1] = d2[row + col] = false;',
  '            board[row] = -1;',
  '        }',
  '    }',
  '}',
  '',
  'int main() {',
  '    int n;',
  '    cin >> n;',
  '    vector<int> board(n, -1);',
  '    vector<bool> cols(n, false), d1(2 * n - 1, false), d2(2 * n - 1, false);',
  '    vector<vector<int>> sols;',
  '    solve(0, n, board, cols, d1, d2, sols);',
  '    cout << sols.size() << "\\n";',
  '    return 0;',
  '}',
];

function snapshotTree(
  allNodes: TreeNodeDatum[],
  activeNodeId: string | null
): { treeNodes: TreeNodeDatum[]; condensed: boolean } {
  if (allNodes.length <= 58) {
    return {
      treeNodes: allNodes.map((n) => ({ ...n, lines: [...n.lines] })),
      condensed: false,
    };
  }

  // Condense historical dead branches while preserving active path + active siblings + solution paths
  const nodeMap = new Map(allNodes.map((n) => [n.id, n]));
  const keepIds = new Set<string>();

  const markAncestors = (id: string | null) => {
    let cur = id;
    const guard = new Set<string>();
    while (cur && nodeMap.has(cur) && !guard.has(cur)) {
      guard.add(cur);
      keepIds.add(cur);
      cur = nodeMap.get(cur)!.parentId;
    }
  };

  markAncestors(activeNodeId);

  // Keep direct children of active path nodes (including recent pruned conflicts)
  const activeAncestorSet = new Set(keepIds);
  for (const node of allNodes) {
    if (node.parentId && activeAncestorSet.has(node.parentId)) {
      keepIds.add(node.id);
    }
    if (node.status === 'solution') {
      markAncestors(node.id);
    }
  }

  return {
    treeNodes: allNodes
      .filter((n) => keepIds.has(n.id))
      .map((n) => ({ ...n, lines: [...n.lines] })),
    condensed: true,
  };
}

export function generateNQueensSteps(
  n: number,
  findAll: boolean
): SimulationStep<NQueensState>[] {
  const safeN = Math.max(4, Math.min(6, n));
  const steps: SimulationStep<NQueensState>[] = [];

  const board = Array(safeN).fill(-1);
  const cols = Array(safeN).fill(false);
  const diag1 = Array(2 * safeN - 1).fill(false);
  const diag2 = Array(2 * safeN - 1).fill(false);
  const solutions: number[][] = [];
  const treeNodes: TreeNodeDatum[] = [];

  let nodeSeq = 0;
  let backtracks = 0;
  let nodesExplored = 0;
  let stopEarly = false;

  const rootId = `nq-${nodeSeq++}`;
  treeNodes.push({
    id: rootId,
    parentId: null,
    lines: [`${safeN}-Queens`, 'row = 0'],
    status: 'active',
  });

  const emitStep = (params: {
    title: string;
    explanation: string;
    pseudo: number[];
    cpp: number[];
    row: number;
    col: number | null;
    attempt: NQueensAttempt | null;
    isSolutionStep?: boolean;
    isBacktrackStep?: boolean;
    activeNodeId: string | null;
  }) => {
    const snap = snapshotTree(treeNodes, params.activeNodeId);
    steps.push({
      stepIndex: steps.length,
      title: params.title,
      explanation: params.explanation,
      activePseudocodeLines: params.pseudo,
      activeCodeLines: params.cpp,
      state: {
        n: safeN,
        findAll,
        board: [...board],
        row: params.row,
        col: params.col,
        cols: [...cols],
        diag1: [...diag1],
        diag2: [...diag2],
        attempt: params.attempt,
        isSolutionStep: Boolean(params.isSolutionStep),
        isBacktrackStep: Boolean(params.isBacktrackStep),
        backtracks,
        nodesExplored,
        solutions: solutions.map((s) => [...s]),
        treeNodes: snap.treeNodes,
        activeNodeId: params.activeNodeId,
        treeCondensed: snap.condensed,
      },
    });
  };

  emitStep({
    title: `Initialize ${safeN}-Queens Backtracking`,
    explanation: `Allocate empty ${safeN}x${safeN} board and boolean attack arrays cols[], diag1[] (row - col), diag2[] (row + col). Mode: ${findAll ? 'Find All Solutions' : 'Stop at First Solution'}.`,
    pseudo: [1],
    cpp: [30, 31, 33],
    row: 0,
    col: null,
    attempt: null,
    activeNodeId: rootId,
  });

  const setStatus = (
    id: string,
    status: TreeNodeDatum['status'],
    badge?: string
  ) => {
    const found = treeNodes.find((t) => t.id === id);
    if (found) {
      found.status = status;
      if (badge !== undefined) found.badge = badge;
    }
  };

  const solve = (row: number, parentNodeId: string): boolean => {
    if (row === safeN) {
      solutions.push([...board]);
      setStatus(parentNodeId, 'solution', `Sol #${solutions.length}`);
      emitStep({
        title: `Solution #${solutions.length} Found: [${board.join(', ')}]`,
        explanation: `All ${safeN} queens are placed without conflicts (row == ${safeN}). Record placement [${board.join(', ')}].`,
        pseudo: [2, 3],
        cpp: [12, 13, 14],
        row,
        col: null,
        attempt: null,
        isSolutionStep: true,
        activeNodeId: parentNodeId,
      });
      if (!findAll) {
        stopEarly = true;
        return true;
      }
      return false;
    }

    for (let col = 0; col < safeN; col++) {
      if (stopEarly) break;

      nodesExplored += 1;
      const d1Idx = row - col + safeN - 1;
      const d2Idx = row + col;
      const conflictReasons: string[] = [];
      if (cols[col]) conflictReasons.push(`col ${col}`);
      if (diag1[d1Idx]) conflictReasons.push(`main-diag (${row - col})`);
      if (diag2[d2Idx]) conflictReasons.push(`anti-diag (${row + col})`);

      const attackers: Array<{ row: number; col: number }> = [];
      for (let r = 0; r < row; r++) {
        const c = board[r];
        if (
          c !== -1 &&
          (c === col || r - c === row - col || r + c === row + col)
        ) {
          attackers.push({ row: r, col: c });
        }
      }

      if (conflictReasons.length > 0) {
        setStatus(parentNodeId, 'explored');
        const prunedId = `nq-${nodeSeq++}`;
        treeNodes.push({
          id: prunedId,
          parentId: parentNodeId,
          edgeLabel: `Q@(${row},${col})`,
          lines: ['X (Conflict)', conflictReasons[0]],
          status: 'pruned',
        });

        emitStep({
          title: `Prune (${row}, ${col}) — Conflict on ${conflictReasons.join(' & ')}`,
          explanation: `isSafe(${row}, ${col}) is false due to ${conflictReasons.join(' and ')}. Prune branch immediately without recursing to row ${row + 1}.`,
          pseudo: [4, 5, 9],
          cpp: [7, 16, 17],
          row,
          col,
          attempt: {
            row,
            col,
            safe: false,
            conflictReasons,
            attackers,
          },
          activeNodeId: prunedId,
        });
        continue;
      }

      // Safe -> place queen and descend
      board[row] = col;
      cols[col] = true;
      diag1[d1Idx] = true;
      diag2[d2Idx] = true;
      setStatus(parentNodeId, 'explored');

      const childId = `nq-${nodeSeq++}`;
      treeNodes.push({
        id: childId,
        parentId: parentNodeId,
        edgeLabel: `Q@(${row},${col})`,
        lines: [`Q(${row}, ${col})`, `row ${row + 1}`],
        status: 'active',
      });

      emitStep({
        title: `Place Queen at (${row}, ${col}) — Descend to Row ${row + 1}`,
        explanation: `isSafe(${row}, ${col}) is true. Mark cols[${col}], diag1[${d1Idx}], diag2[${d2Idx}] = true and call solve(${row + 1}).`,
        pseudo: [4, 5, 6, 7],
        cpp: [16, 17, 18, 19, 20],
        row,
        col,
        attempt: {
          row,
          col,
          safe: true,
          conflictReasons: [],
          attackers: [],
        },
        activeNodeId: childId,
      });

      const foundAndStop = solve(row + 1, childId);
      if (foundAndStop) return true;

      // Backtrack
      const childNode = treeNodes.find((t) => t.id === childId);
      if (childNode && childNode.status !== 'solution') {
        childNode.status = 'backtracked';
      }
      setStatus(parentNodeId, 'active');

      board[row] = -1;
      cols[col] = false;
      diag1[d1Idx] = false;
      diag2[d2Idx] = false;
      backtracks += 1;

      emitStep({
        title: `Backtrack: Remove Queen from (${row}, ${col})`,
        explanation: `Unwind from row ${row + 1}: remove queen at (${row}, ${col}) and clear cols[${col}], diag1[${d1Idx}], diag2[${d2Idx}].`,
        pseudo: [8],
        cpp: [21, 22],
        row,
        col,
        attempt: null,
        isBacktrackStep: true,
        activeNodeId: parentNodeId,
      });
    }

    return false;
  };

  solve(0, rootId);
  setStatus(rootId, solutions.length > 0 && !findAll ? 'explored' : 'backtracked');

  emitStep({
    title: `N-Queens Complete — ${solutions.length} Solution(s) Found`,
    explanation: `Explored ${nodesExplored} candidate cells with ${backtracks} backtrack(s). Total solutions recorded: ${solutions.length}.`,
    pseudo: [1],
    cpp: [34, 35],
    row: safeN,
    col: null,
    attempt: null,
    isSolutionStep: solutions.length > 0 && !findAll,
    activeNodeId: null,
  });

  return steps;
}
