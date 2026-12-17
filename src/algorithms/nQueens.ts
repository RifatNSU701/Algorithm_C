import type { TreeNodeDatum } from '@/components/visualizers/StateSpaceTree';
import type {
  CodeBlockExplanation,
  CppCodeLine,
  SimulationStep,
} from '@/types/simulation';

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
  'solve(row):',
  '  if row == N:',
  '    save board; return',
  '  for col = 0 to N - 1:',
  '    if isSafe(row, col):',
  '      board[row][col] = \'Q\'',
  '      solve(row + 1)',
  '      board[row][col] = \'.\'  // backtrack',
  '',
  'isSafe(row, col):',
  '  check column above (r < row)',
  '  check upper-left diagonal (r--, c--)',
  '  check upper-right diagonal (r--, c++)',
  '  return true if clear else false',
];

export const N_QUEENS_CPP: CppCodeLine[] = [
  { code: '#include <iostream>', comment: 'For cin and cout' },
  { code: '#include <vector>' },
  { code: '#include <string>', comment: 'Each board row is a string of "." and "Q"' },
  { code: 'using namespace std;' },
  { code: '' },
  { code: 'bool isSafe(const vector<string>& board, int row, int col, int n) {' },
  { code: '    for (int r = 0; r < row; r++) {', comment: '1. Check same column straight up' },
  { code: '        if (board[r][col] == \'Q\') return false;' },
  { code: '    }' },
  { code: '    for (int r = row - 1, c = col - 1; r >= 0 && c >= 0; r--, c--) {' },
  { code: '        if (board[r][c] == \'Q\') return false;', comment: '2. Check upper-left diagonal' },
  { code: '    }' },
  { code: '    for (int r = row - 1, c = col + 1; r >= 0 && c < n; r--, c++) {' },
  { code: '        if (board[r][c] == \'Q\') return false;', comment: '3. Check upper-right diagonal' },
  { code: '    }' },
  { code: '    return true;', comment: 'Safe! No earlier queen attacks (row, col)' },
  { code: '}' },
  { code: '' },
  { code: 'void solve(vector<string>& board, int row, int n, vector<vector<string>>& sols) {' },
  { code: '    if (row == n) {', comment: 'Base case: placed N safe queens (rows 0..n-1)' },
  { code: '        sols.push_back(board);', comment: 'Store valid board solution' },
  { code: '        return;' },
  { code: '    }' },
  { code: '    for (int col = 0; col < n; col++) {', comment: 'Try each column in current row' },
  { code: '        if (isSafe(board, row, col, n)) {' },
  { code: '            board[row][col] = \'Q\';', comment: 'Choose: place queen at (row, col)' },
  { code: '            solve(board, row + 1, n, sols);', comment: 'Explore: move down to row + 1' },
  { code: '            board[row][col] = \'.\';', comment: 'Backtrack: remove queen to try next col' },
  { code: '        }' },
  { code: '    }' },
  { code: '}' },
  { code: '' },
  { code: 'int main() {' },
  { code: '    int n;' },
  { code: '    cin >> n;' },
  { code: '    vector<string> board(n, string(n, \'.\'));', comment: 'Empty n x n board filled with "."' },
  { code: '    vector<vector<string>> sols;' },
  { code: '    solve(board, 0, n, sols);' },
  { code: '    cout << "Total solutions: " << sols.size() << "\\n";' },
  { code: '    return 0;' },
  { code: '}' },
];

export const N_QUEENS_CODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'nq-issafe',
    title: 'Check Column, Upper-Left & Upper-Right Diagonals',
    lineRange: [6, 17],
    explanation:
      'Because we place queens strictly one row at a time from row 0 down to n-1, no queen exists at or below `row`, and no two queens share `row`. Therefore `isSafe` only needs 3 upward checks: (1) column `col`, (2) upper-left (`r--, c--`), and (3) upper-right (`r--, c++`).',
    examTrap:
      'Optional O(1) speedup shown in the visualizer inspector: you can also use boolean arrays `cols[col]`, `diag1[row - col + n - 1]`, and `diag2[row + col]`—just don’t forget the `+ n - 1` shift if you write that on paper!',
  },
  {
    id: 'nq-base',
    title: 'Base Case: All N Rows Filled',
    lineRange: [19, 23],
    explanation:
      'When `row == n`, every row 0..n-1 already holds a non-attacking queen, so save `board` into `sols` and return.',
  },
  {
    id: 'nq-backtrack',
    title: 'Place Queen, Recurse Row + 1, Reset to `.`',
    lineRange: [24, 30],
    explanation:
      'For each safe column `col`, set `board[row][col] = \'Q\'`, explore `solve(row + 1)`, and then unconditionally undo with `board[row][col] = \'.\'` so the next column in this row starts clean.',
    examTrap:
      'Forgetting `board[row][col] = \'.\';` after the recursive call leaves ghost queens behind that wrongly block all remaining branches!',
  },
  {
    id: 'nq-main',
    title: 'Initialize Empty Board & Launch solve(0)',
    lineRange: [33, 41],
    explanation:
      'Create an `n x n` grid of `\'.\'` characters (`vector<string>(n, string(n, \'.\'))`) and start backtracking from `row = 0`. For N = 4 there are 2 solutions; for N = 2 or 3 there are 0.',
  },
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
    cpp: [36, 37, 38],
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
        cpp: [20, 21, 22],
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
          explanation: `Cell (${row}, ${col}) is under attack along ${conflictReasons.join(' and ')}, so prune this branch right away without going to row ${row + 1}.`,
          pseudo: [4, 5, 10, 11, 12, 13, 14],
          cpp: [6, 24, 25],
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
        cpp: [24, 25, 26, 27],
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
        cpp: [28],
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
    cpp: [38, 39],
    row: safeN,
    col: null,
    attempt: null,
    isSolutionStep: solutions.length > 0 && !findAll,
    activeNodeId: null,
  });

  return steps;
}
