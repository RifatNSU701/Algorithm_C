import type { GraphEdgeSpec, GraphNodeSpec } from '@/data/graphs';
import type { EdgeVisualState } from '@/components/visualizers/GraphCanvas';
import type { TreeNodeDatum } from '@/components/visualizers/StateSpaceTree';
import type {
  CodeBlockExplanation,
  SemanticState,
  SimulationStep,
} from '@/types/simulation';

export interface MatteColorToken {
  id: number; // 1..4
  short: string; // C1..C4
  name: string;
  fill: string;
  stroke: string;
  text: string;
}

export const MATTE_GRAPH_COLORS: MatteColorToken[] = [
  {
    id: 1,
    short: 'C1',
    name: 'Coral',
    fill: '#FFE4E6',
    stroke: '#E11D48',
    text: '#9F1239',
  },
  {
    id: 2,
    short: 'C2',
    name: 'Sky',
    fill: '#E0F2FE',
    stroke: '#0284C7',
    text: '#075985',
  },
  {
    id: 3,
    short: 'C3',
    name: 'Mint',
    fill: '#DCFCE7',
    stroke: '#16A34A',
    text: '#166534',
  },
  {
    id: 4,
    short: 'C4',
    name: 'Gold',
    fill: '#FEF3C7',
    stroke: '#D97706',
    text: '#92400E',
  },
];

export interface GraphColoringState {
  m: number;
  colors: number[]; // 0 = unassigned, 1..4 = assigned
  activeVertex: number | null;
  attemptedColor: number | null;
  conflictNeighbor: number | null;
  succeeded: boolean;
  finished: boolean;
  backtracks: number;
  conflictLog: string[];
  nodeStates: Record<number, SemanticState>;
  edgeStates: Record<string, EdgeVisualState>;
  treeNodes: TreeNodeDatum[];
  activeNodeId: string | null;
}

export const GRAPH_COLORING_PSEUDOCODE: string[] = [
  'Algorithm graphColoring(v, m, color):',
  '  If v == V: return true (every vertex has a valid color)',
  '  For each color c from 1 to m:',
  '    If isSafe(v, c) (no neighbor uses color c):',
  '      Assign color[v] = c',
  '      If graphColoring(v + 1, m, color) succeeds: return true',
  '      Reset color[v] = 0 (backtrack and try next color)',
  '    Else: skip color c immediately (adjacent conflict)',
  '  Return false (no color works; force previous vertex to change)',
  '',
  'Helper isSafe(v, c):',
  '  For each neighbor u of vertex v:',
  '    If color[u] == c: return false',
  '  Return true',
];

export const GRAPH_COLORING_PSEUDOCODE_EXPLANATIONS: CodeBlockExplanation[] = [
  {
    id: 'gc-base',
    title: 'Base Case: All V Vertices Colored',
    lineRange: [1, 2],
    explanation:
      'Because we assign vertices in order 0, 1, ..., V - 1, reaching v == V proves all vertices have conflict-free colors.',
  },
  {
    id: 'gc-try',
    title: 'Try Colors 1..m & Backtrack on Failure',
    lineRange: [3, 9],
    explanation:
      'Test each color c from 1 to m. Whenever recursive `graphColoring(v + 1)` fails, `color[v] = 0` erases the choice before trying c + 1; if all m colors fail, return `false` to backtrack to v - 1.',
    examTrap:
      'Forgetting `color[v] = 0` on backtrack leaves old colors behind on vertex v, causing false conflicts when testing sibling branches!',
  },
  {
    id: 'gc-issafe',
    title: 'Neighbor Conflict Check (isSafe)',
    lineRange: [11, 14],
    explanation:
      'Scan every edge attached to v. Color c is legal iff NO already-colored neighbor u currently holds color c. For graphs with a k-clique or odd cycle, you always need at least k or 3 colors respectively.',
  },
];

function snapshotTree(
  allNodes: TreeNodeDatum[],
  activeNodeId: string | null
): TreeNodeDatum[] {
  if (allNodes.length <= 55) {
    return allNodes.map((n) => ({ ...n, lines: [...n.lines] }));
  }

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
  const anc = new Set(keepIds);
  for (const node of allNodes) {
    if (node.parentId && anc.has(node.parentId)) keepIds.add(node.id);
    if (node.status === 'solution') markAncestors(node.id);
  }
  return allNodes
    .filter((n) => keepIds.has(n.id))
    .map((n) => ({ ...n, lines: [...n.lines] }));
}

export function generateGraphColoringSteps(
  nodes: GraphNodeSpec[],
  edges: GraphEdgeSpec[],
  m: number
): SimulationStep<GraphColoringState>[] {
  const safeM = Math.max(2, Math.min(4, m));
  const n = nodes.length;
  const steps: SimulationStep<GraphColoringState>[] = [];

  const adj: Array<Array<{ to: number; edgeId: string }>> = Array.from(
    { length: n },
    () => []
  );
  for (const e of edges) {
    adj[e.u].push({ to: e.v, edgeId: e.id });
    adj[e.v].push({ to: e.u, edgeId: e.id });
  }
  for (const list of adj) list.sort((a, b) => a.to - b.to);

  const colors = Array(n).fill(0);
  const conflictLog: string[] = [];
  const treeNodes: TreeNodeDatum[] = [];
  let nodeSeq = 0;
  let backtracks = 0;

  const rootId = `gc-${nodeSeq++}`;
  treeNodes.push({
    id: rootId,
    parentId: null,
    lines: [`m = ${safeM}`, 'v = 0'],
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

  const makeVisuals = (opts: {
    activeV: number | null;
    conflictU: number | null;
    conflictEdgeId: string | null;
    solved?: boolean;
  }): {
    nodeStates: Record<number, SemanticState>;
    edgeStates: Record<string, EdgeVisualState>;
  } => {
    const nodeStates: Record<number, SemanticState> = {};
    for (let v = 0; v < n; v++) {
      if (opts.conflictU !== null && (v === opts.activeV || v === opts.conflictU)) {
        nodeStates[v] = 'conflict';
      } else if (opts.solved) {
        nodeStates[v] = 'settled';
      } else if (opts.activeV === v) {
        nodeStates[v] = 'active';
      } else if (colors[v] > 0) {
        nodeStates[v] = 'settled';
      } else {
        nodeStates[v] = 'idle';
      }
    }

    const edgeStates: Record<string, EdgeVisualState> = {};
    for (const e of edges) {
      if (opts.conflictEdgeId === e.id) edgeStates[e.id] = 'rejected';
      else if (opts.solved) edgeStates[e.id] = 'selected';
      else if (
        opts.activeV !== null &&
        (e.u === opts.activeV || e.v === opts.activeV)
      ) {
        edgeStates[e.id] = 'candidate';
      } else {
        edgeStates[e.id] = 'idle';
      }
    }
    return { nodeStates, edgeStates };
  };

  const emitStep = (params: {
    title: string;
    explanation: string;
    pseudo: number[];
    activeV: number | null;
    attemptedColor: number | null;
    conflictU: number | null;
    conflictEdgeId: string | null;
    succeeded: boolean;
    finished: boolean;
    activeNodeId: string | null;
  }) => {
    const vis = makeVisuals({
      activeV: params.activeV,
      conflictU: params.conflictU,
      conflictEdgeId: params.conflictEdgeId,
      solved: params.succeeded,
    });
    steps.push({
      stepIndex: steps.length,
      title: params.title,
      explanation: params.explanation,
      activePseudocodeLines: params.pseudo,
      state: {
        m: safeM,
        colors: [...colors],
        activeVertex: params.activeV,
        attemptedColor: params.attemptedColor,
        conflictNeighbor: params.conflictU,
        succeeded: params.succeeded,
        finished: params.finished,
        backtracks,
        conflictLog: [...conflictLog],
        nodeStates: vis.nodeStates,
        edgeStates: vis.edgeStates,
        treeNodes: snapshotTree(treeNodes, params.activeNodeId),
        activeNodeId: params.activeNodeId,
      },
    });
  };

  emitStep({
    title: `Initialize ${safeM}-Coloring on ${n} Vertices`,
    explanation: `Set color[0..${n - 1}] = 0 (uncolored). Try assigning colors from {${MATTE_GRAPH_COLORS.slice(0, safeM).map((c) => `${c.short}:${c.name}`).join(', ')}} starting at vertex 0.`,
    pseudo: [1],
    activeV: 0,
    attemptedColor: null,
    conflictU: null,
    conflictEdgeId: null,
    succeeded: false,
    finished: false,
    activeNodeId: rootId,
  });

  const solve = (v: number, parentNodeId: string): boolean => {
    if (v === n) {
      setStatus(parentNodeId, 'solution', 'Valid');
      emitStep({
        title: `Valid ${safeM}-Coloring Found!`,
        explanation: `All ${n} vertices assigned without adjacent conflicts: [${colors.map((c, idx) => `v${idx}=${MATTE_GRAPH_COLORS[c - 1].name}`).join(', ')}].`,
        pseudo: [2],
        activeV: null,
        attemptedColor: null,
        conflictU: null,
        conflictEdgeId: null,
        succeeded: true,
        finished: true,
        activeNodeId: parentNodeId,
      });
      return true;
    }

    for (let c = 1; c <= safeM; c++) {
      const token = MATTE_GRAPH_COLORS[c - 1];
      const conflictEdge = adj[v].find((nb) => colors[nb.to] === c);

      if (conflictEdge) {
        const u = conflictEdge.to;
        const prevColor = colors[v];
        colors[v] = c; // temporarily show attempted color with conflict border
        conflictLog.push(
          `v${v} = ${token.name}: CONFLICT with neighbor v${u} (${token.name})`
        );
        setStatus(parentNodeId, 'explored');

        const prunedId = `gc-${nodeSeq++}`;
        treeNodes.push({
          id: prunedId,
          parentId: parentNodeId,
          edgeLabel: `v${v}=${token.short}`,
          lines: [`X Conflict`, `adj v${u}=${token.short}`],
          status: 'pruned',
        });

        emitStep({
          title: `Prune v${v} = ${token.name}: Conflicts with Neighbor v${u}`,
          explanation: `isSafe(${v}, ${token.name}) returns false because adjacent vertex v${u} already has color ${token.name}.`,
          pseudo: [3, 4, 8, 11, 12, 13],
          activeV: v,
          attemptedColor: c,
          conflictU: u,
          conflictEdgeId: conflictEdge.edgeId,
          succeeded: false,
          finished: false,
          activeNodeId: prunedId,
        });

        colors[v] = prevColor;
        continue;
      }

      // Safe -> assign color[v] = c and descend
      colors[v] = c;
      conflictLog.push(`v${v} = ${token.name}: Safe (no neighbor conflict)`);
      setStatus(parentNodeId, 'explored');

      const childId = `gc-${nodeSeq++}`;
      treeNodes.push({
        id: childId,
        parentId: parentNodeId,
        edgeLabel: `v${v}=${token.short}`,
        lines: [`v${v}: ${token.name}`, v + 1 < n ? `next v${v + 1}` : 'all colored'],
        status: 'active',
      });

      emitStep({
        title: `Assign v${v} = ${token.name} (${token.short}) — Recurse to v${v + 1}`,
        explanation: `isSafe(${v}, ${token.name}) is true. Set color[${v}] = ${token.name} and call graphColoring(${v + 1}).`,
        pseudo: [3, 4, 5, 6, 14],
        activeV: v,
        attemptedColor: c,
        conflictU: null,
        conflictEdgeId: null,
        succeeded: false,
        finished: false,
        activeNodeId: childId,
      });

      if (solve(v + 1, childId)) {
        return true;
      }

      // Backtrack
      const childNode = treeNodes.find((t) => t.id === childId);
      if (childNode && childNode.status !== 'solution') {
        childNode.status = 'backtracked';
      }
      setStatus(parentNodeId, 'active');

      colors[v] = 0;
      backtracks += 1;
      conflictLog.push(`Backtrack v${v}: reset color[${v}] = 0`);

      emitStep({
        title: `Backtrack at v${v}: Reset color[${v}] = 0`,
        explanation: `No valid coloring completed under v${v} = ${token.name}. Reset color[${v}] = 0 and try the next color.`,
        pseudo: [7],
        activeV: v,
        attemptedColor: null,
        conflictU: null,
        conflictEdgeId: null,
        succeeded: false,
        finished: false,
        activeNodeId: parentNodeId,
      });
    }

    return false;
  };

  const ok = solve(0, rootId);
  if (!ok) {
    setStatus(rootId, 'pruned', 'No Sol');
    emitStep({
      title: `No Valid ${safeM}-Coloring Exists (χ(G) > ${safeM})`,
      explanation: `Exhausted all ${safeM}-color assignments across ${n} vertices with ${backtracks} backtracks. The graph's chromatic number χ(G) exceeds ${safeM}.`,
      pseudo: [9],
      activeV: null,
      attemptedColor: null,
      conflictU: null,
      conflictEdgeId: null,
      succeeded: false,
      finished: true,
      activeNodeId: rootId,
    });
  }

  return steps;
}
