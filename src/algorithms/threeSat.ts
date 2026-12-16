import type { TreeNodeDatum } from '@/components/visualizers/StateSpaceTree';
import type { CodeBlockExplanation, SimulationStep } from '@/types/simulation';

export interface SatLiteral {
  varIndex: number; // 0-based (0 -> x1, 1 -> x2, ...)
  negated: boolean;
}

export interface SatClause {
  id: string;
  literals: [SatLiteral, SatLiteral, SatLiteral];
}

export interface SatPreset {
  id: string;
  name: string;
  description: string;
  numVars: number;
  clauses: SatClause[];
}

export interface EvaluatedLiteral {
  text: string;
  value: 'true' | 'false' | 'unassigned';
}

export interface EvaluatedClause {
  id: string;
  label: string;
  literals: EvaluatedLiteral[];
  status: 'satisfied' | 'pending' | 'falsified';
}

export interface ThreeSatState {
  numVars: number;
  assignments: Array<boolean | null>; // length = numVars
  depth: number;
  clauses: EvaluatedClause[];
  satisfyingAssignments: string[];
  prunedCount: number;
  isComplete: boolean;
  treeNodes: TreeNodeDatum[];
  activeNodeId: string | null;
}

const L = (varNum: number, negated = false): SatLiteral => ({
  varIndex: varNum - 1,
  negated,
});

export const THREE_SAT_PRESETS: SatPreset[] = [
  {
    id: 'sat-3var',
    name: 'Satisfiable 3-CNF (3 Vars, 3 Clauses)',
    description:
      '(x1 v !x2 v x3) ^ (!x1 v x2 v x3) ^ (x1 v x2 v !x3) — 5 of 8 assignments satisfy.',
    numVars: 3,
    clauses: [
      { id: 'C1', literals: [L(1), L(2, true), L(3)] },
      { id: 'C2', literals: [L(1, true), L(2), L(3)] },
      { id: 'C3', literals: [L(1), L(2), L(3, true)] },
    ],
  },
  {
    id: 'sat-early-prune',
    name: 'Satisfiable + Early Pruning (4 Vars, 4 Clauses)',
    description:
      'Clauses on {x1, x2, x3} falsify at depth 3, pruning x4 subtrees mid-tree.',
    numVars: 4,
    clauses: [
      { id: 'C1', literals: [L(1), L(2), L(3)] },
      { id: 'C2', literals: [L(1, true), L(2, true), L(3)] },
      { id: 'C3', literals: [L(1, true), L(2), L(4)] },
      { id: 'C4', literals: [L(1), L(3, true), L(4, true)] },
    ],
  },
  {
    id: 'sat-unsat',
    name: 'Unsatisfiable 3-CNF (3 Vars, 8 Clauses)',
    description:
      'All 8 clauses over {x1, x2, x3}: every branch falsifies at depth 3.',
    numVars: 3,
    clauses: [
      { id: 'C1', literals: [L(1), L(2), L(3)] },
      { id: 'C2', literals: [L(1), L(2), L(3, true)] },
      { id: 'C3', literals: [L(1), L(2, true), L(3)] },
      { id: 'C4', literals: [L(1), L(2, true), L(3, true)] },
      { id: 'C5', literals: [L(1, true), L(2), L(3)] },
      { id: 'C6', literals: [L(1, true), L(2), L(3, true)] },
      { id: 'C7', literals: [L(1, true), L(2, true), L(3)] },
      { id: 'C8', literals: [L(1, true), L(2, true), L(3, true)] },
    ],
  },
];

export const THREE_SAT_PSEUDOCODE: string[] = [
  'Algorithm solve3SAT(depth, assign, clauses):',
  '  Evaluate every clause under current partial assignment',
  '  If any clause has ALL 3 literals False (FALSIFIED):',
  '    Prune this entire subtree immediately and return false',
  '  If all variables are assigned (depth == numVars):',
  '    Record satisfying truth assignment and return true',
  '  For val in {True, False}:',
  '    Assign variable x_(depth + 1) = val',
  '    Recurse: solve3SAT(depth + 1, assign, clauses)',
  '    Reset x_(depth + 1) = UNASSIGNED (backtrack)',
];

export const THREE_SAT_PSEUDOCODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'sat-prune',
    title: 'Early Clause Evaluation & Falsified Subtree Pruning',
    lineRange: [1, 4],
    explanation:
      'Every clause is an OR of 3 literals (for example `x1 OR !x2 OR x3`). If even ONE literal is True, that clause is already Satisfied. If ALL 3 literals become False before the leaf, no extension below can rescue the AND-formula—so prune immediately!',
    examTrap:
      'In 3-CNF (`clause1 AND clause2 AND ...`), ALL clauses must be True, while inside each clause only AT LEAST ONE literal needs to be True.',
  },
  {
    id: 'sat-leaf',
    title: 'Base Case: Full Assignment Reached Without Falsification',
    lineRange: [5, 6],
    explanation:
      'If `depth == numVars` and no clause is falsified, every clause must contain at least one True literal—meaning we found a valid certificate verifiable in O(m) time!',
  },
  {
    id: 'sat-branch',
    title: 'Branch True / False Binary State-Space Tree',
    lineRange: [7, 10],
    explanation:
      'Pick `True` then `False` for variable `x_(depth+1)`, explore the subtree, and unassign on return so sibling branches start cleanly. Worst-case tree explores O(2^n) assignments.',
    examTrap:
      'Don’t confuse 2-SAT (in P) or 3-DNF (in P) with 3-CNF 3-SAT (NP-Complete)!',
  },
];

export function formatLiteral(lit: SatLiteral): string {
  return `${lit.negated ? '¬' : ''}x${lit.varIndex + 1}`;
}

function evaluateClauses(
  clauses: SatClause[],
  assignments: Array<boolean | null>
): EvaluatedClause[] {
  return clauses.map((clause, idx) => {
    let anyTrue = false;
    let anyUnassigned = false;

    const evaluatedLiterals: EvaluatedLiteral[] = clause.literals.map((lit) => {
      const val = assignments[lit.varIndex];
      if (val === null || val === undefined) {
        anyUnassigned = true;
        return { text: formatLiteral(lit), value: 'unassigned' };
      }
      const truth = lit.negated ? !val : val;
      if (truth) anyTrue = true;
      return { text: formatLiteral(lit), value: truth ? 'true' : 'false' };
    });

    const status: EvaluatedClause['status'] = anyTrue
      ? 'satisfied'
      : anyUnassigned
        ? 'pending'
        : 'falsified';

    return {
      id: clause.id || `C${idx + 1}`,
      label: `C${idx + 1}`,
      literals: evaluatedLiterals,
      status,
    };
  });
}

export function generateThreeSatSteps(
  numVars: number,
  clauses: SatClause[]
): SimulationStep<ThreeSatState>[] {
  const safeN = Math.max(2, Math.min(4, numVars));
  const steps: SimulationStep<ThreeSatState>[] = [];
  const assignments: Array<boolean | null> = Array(safeN).fill(null);
  const satisfyingAssignments: string[] = [];
  const treeNodes: TreeNodeDatum[] = [];
  let nodeSeq = 0;
  let prunedCount = 0;

  const rootId = `sat-${nodeSeq++}`;
  treeNodes.push({
    id: rootId,
    parentId: null,
    lines: ['Root', `x1..x${safeN} = ?`],
    status: 'active',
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

  const emit = (params: {
    title: string;
    explanation: string;
    pseudo: number[];
    depth: number;
    evaluated: EvaluatedClause[];
    activeNodeId: string | null;
    isComplete?: boolean;
  }) => {
    steps.push({
      stepIndex: steps.length,
      title: params.title,
      explanation: params.explanation,
      activePseudocodeLines: params.pseudo,
      state: {
        numVars: safeN,
        assignments: [...assignments],
        depth: params.depth,
        clauses: params.evaluated,
        satisfyingAssignments: [...satisfyingAssignments],
        prunedCount,
        isComplete: Boolean(params.isComplete),
        treeNodes: treeNodes.map((t) => ({ ...t, lines: [...t.lines] })),
        activeNodeId: params.activeNodeId,
      },
    });
  };

  emit({
    title: `Initialize 3-SAT State-Space Tree (${safeN} Variables, ${clauses.length} Clauses)`,
    explanation: `All variables x1..x${safeN} start unassigned. Branch T then F at each level and prune immediately if any clause becomes all-False.`,
    pseudo: [1, 2],
    depth: 0,
    evaluated: evaluateClauses(clauses, assignments),
    activeNodeId: rootId,
  });

  const dfs = (depth: number, nodeId: string) => {
    const evaluated = evaluateClauses(clauses, assignments);
    const falsifiedClause = evaluated.find((c) => c.status === 'falsified');

    if (falsifiedClause) {
      prunedCount += 1;
      setStatus(nodeId, 'pruned', `FALSIFIED (${falsifiedClause.label})`);
      emit({
        title: `Prune Branch: Clause ${falsifiedClause.label} is FALSIFIED`,
        explanation: `Under (${assignments.map((v, idx) => `x${idx + 1}=${v === null ? '?' : v ? 'T' : 'F'}`).join(', ')}), all literals of ${falsifiedClause.label} are False. Prune subtree immediately.`,
        pseudo: [2, 3, 4],
        depth,
        evaluated,
        activeNodeId: nodeId,
      });
      return;
    }

    if (depth === safeN) {
      const label = assignments.map((v) => (v ? 'T' : 'F')).join(', ');
      satisfyingAssignments.push(`(${label})`);
      setStatus(nodeId, 'solution', 'SAT');
      emit({
        title: `Satisfying Assignment Found: (${label})`,
        explanation: `All ${clauses.length} clauses evaluate to True! Record (${label}) as solution #${satisfyingAssignments.length}.`,
        pseudo: [5, 6],
        depth,
        evaluated,
        activeNodeId: nodeId,
      });
      return;
    }

    for (const val of [true, false]) {
      assignments[depth] = val;
      setStatus(nodeId, 'explored');

      const childId = `sat-${nodeSeq++}`;
      const valStr = val ? 'T' : 'F';
      const partialLine = assignments
        .slice(0, depth + 1)
        .map((v, i) => `x${i + 1}=${v ? 'T' : 'F'}`)
        .join(' ');

      treeNodes.push({
        id: childId,
        parentId: nodeId,
        edgeLabel: `x${depth + 1}=${valStr}`,
        lines: [partialLine, depth + 1 === safeN ? 'leaf' : `next x${depth + 2}`],
        status: 'active',
      });

      const nextEval = evaluateClauses(clauses, assignments);
      emit({
        title: `Assign x${depth + 1} = ${valStr}`,
        explanation: `Branch x${depth + 1} <- ${valStr} and re-evaluate all ${clauses.length} clauses.`,
        pseudo: [7, 8, 9],
        depth: depth + 1,
        evaluated: nextEval,
        activeNodeId: childId,
      });

      dfs(depth + 1, childId);

      const childNode = treeNodes.find((t) => t.id === childId);
      if (
        childNode &&
        childNode.status !== 'solution' &&
        childNode.status !== 'pruned'
      ) {
        childNode.status = 'backtracked';
      }
      setStatus(nodeId, 'active');
      assignments[depth] = null;

      emit({
        title: `Backtrack: Unassign x${depth + 1}`,
        explanation: `Return from x${depth + 1} = ${valStr} branch and reset x${depth + 1} = UNASSIGNED.`,
        pseudo: [10],
        depth,
        evaluated: evaluateClauses(clauses, assignments),
        activeNodeId: nodeId,
      });
    }
  };

  dfs(0, rootId);
  setStatus(
    rootId,
    satisfyingAssignments.length > 0 ? 'explored' : 'pruned',
    satisfyingAssignments.length > 0 ? 'SATISFIABLE' : 'UNSAT'
  );

  emit({
    title:
      satisfyingAssignments.length > 0
        ? `3-SAT Result: SATISFIABLE (${satisfyingAssignments.length} Assignment(s))`
        : '3-SAT Result: UNSATISFIABLE (All Branches Falsified)',
    explanation:
      satisfyingAssignments.length > 0
        ? `Search complete. Found ${satisfyingAssignments.length} satisfying assignment(s): ${satisfyingAssignments.join(', ')}. Pruned ${prunedCount} falsified branch(es).`
        : `Every branch falsified at least one clause (${prunedCount} pruned branches). No truth assignment satisfies the formula.`,
    pseudo: [1],
    depth: 0,
    evaluated: evaluateClauses(clauses, assignments),
    activeNodeId: null,
    isComplete: true,
  });

  return steps;
}
